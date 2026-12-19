import { matchesSiteOrigin } from "@/config/site-origin";
import { createHmac, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { published } from "@/content/published";

const requestSchema = z.object({
  message: z.string().trim().min(1).max(5000),
  timezone: z.string().max(80).optional(),
}).strict();
const responseSchema = z.object({
  reply: z.string().trim().min(1).max(24000),
  actions: z.array(z.enum(["book","review","contact"])).max(3),
  sources:z.array(z.object({url:z.url({protocol:/^https$/}),title:z.string()})).max(5).optional(),
  outOfScope: z.boolean().optional(),
  meeting: z.object({
    step: z.enum(["pick", "result"]),
    time: z.string().regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/).optional(),
  }).optional(),
  summary: z.string().min(10).max(3000).optional(),
  knowledge_version: z.string().nullable(),
});
const headers = { "Cache-Control":"no-store" };
const fail = (status: number) => NextResponse.json({error:"Chat unavailable"},{status,headers});
const limits = new Map<string,{until:number,count:number}>();

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!matchesSiteOrigin(origin, process.env.SITE_URL || request.nextUrl.origin)) return fail(403);
  const secret = process.env.CHAT_AGENT_SECRET;
  const url = process.env.CHAT_AGENT_URL;
  if (!url || !secret || secret.length < 32) return fail(503);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail(415);
  const size = Number(request.headers.get("content-length"));
  if (!size || size > 24576) return fail(413);
  const parsed = requestSchema.safeParse(await request.json().catch(()=>null));
  if (!parsed.success) return fail(422);
  const sign = (value:string) => createHmac("sha256",secret).update(value).digest("base64url");
  const [id,signature] = (request.cookies.get("chat-session")?.value ?? "").split(".");
  const visitor = z.uuid().safeParse(id).success && sign(id) === signature ? id : randomUUID();
  const now = Date.now();
  for (const [k,v] of limits) if (v.until<=now) limits.delete(k);
  const bucket = limits.get(visitor) ?? {until:now+60000,count:0};
  if (++bucket.count>12 || limits.size>=5000) return fail(429);
  limits.set(visitor,bucket);
  const hex = createHmac("sha256",secret).update("conversation:"+visitor).digest("hex");
  const conversation_id = [hex.slice(0,8),hex.slice(8,12),"4"+hex.slice(13,16),"8"+hex.slice(17,20),hex.slice(20,32)].join("-");
  try {
    const target = new URL("/v1/chat",url);
    if (target.protocol !== "https:" && target.hostname !== "127.0.0.1") return fail(503);
    const upstream = await fetch(target,{
      method:"POST",redirect:"error",cache:"no-store",signal:AbortSignal.timeout(60000),
      headers:{"Content-Type":"application/json",Authorization:"Bearer "+secret,
        "X-Visitor-Session":visitor,"Idempotency-Key":randomUUID()},
      body:JSON.stringify({...parsed.data,conversation_id,webBooking:true}),
    });
    if (!upstream.ok) return fail(upstream.status === 429 ? 429 : 503);
    const result = responseSchema.parse(await upstream.json());
    const booking = result.actions.includes("book") ? (await published()).content.links.booking : undefined;
    const response = NextResponse.json({...result,booking},{headers});
    response.cookies.set("chat-session",visitor+"."+sign(visitor),{
      httpOnly:true,secure:process.env.SITE_ENV==="production",sameSite:"strict",path:"/api/chat",maxAge:1800,
    });
    return response;
  } catch { return fail(503); }
}
