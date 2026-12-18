import { z } from "zod";
import { database } from "@/features/admin/db";
import { guidance, searchTopic } from "@/features/admin/intelligence";
import { published, publicData } from "@/content/published";

const input = z.object({
  message: z.string().min(1).max(4000),
  history: z.array(z.string().max(800)).max(4),
  searches: z.number().int().nonnegative(),
  unknown: z.boolean(),
  generate: z.boolean(),
});
export async function POST(request: Request) {
  const secret = process.env.CHAT_AGENT_SECRET;
  if (!secret || secret.length < 32 || request.headers.get("authorization") !== "Bearer " + secret)
    return new Response(null, { status: 403 });
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const { message, history, searches, unknown, generate } = parsed.data;
  if (process.env.ASSISTANT_SETTINGS !== "true") return new Response(null, { status: 503 });
  const db = database();
  const { data: settings } = await db.from("assistant_settings").select("*").eq("id", 1).single();
  if (!settings) return new Response(null, { status: 503 });
  const limits = { messages: settings.messages, minutes: settings.session_minutes, words: settings.words };
  if (!generate) return Response.json({ limits });
  const search =
    Boolean(searchTopic(message)) && searches < settings.searches && process.env.WEB_SEARCH === "true";
  try {
    if (searchTopic(message) && !search) throw Error("No search capacity");
    const facts = JSON.stringify(publicData(await published())).slice(0, 12000);
    const result = await guidance(message, history, facts, settings.rules, search, settings.words);
    return Response.json({ limits, search, ...result });
  } catch {
    if (unknown) {
      const topic =
        searchTopic(message) ||
        (/invoice/i.test(message)
          ? "Invoice processing"
          : /report/i.test(message)
            ? "Report preparation"
            : "Unclassified workflow question");
      await db.from("knowledge_gaps").insert({ anonymized_question: topic });
    }
    return Response.json({ limits, search });
  }
}
