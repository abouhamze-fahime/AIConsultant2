import { matchesSiteOrigin } from "@/config/site-origin";
import { after } from "next/server";
import { prepareDraft } from "@/features/admin/intelligence";
import { chatSchema, consultationSchema, fieldMessages } from "@/features/consultation/schema";
import { getConsultationConfig, saveConsultation } from "@/features/consultation/server/supabase";

export const runtime = "nodejs";

const maximumBodyBytes = 80 * 1024;
const validKey = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const jsonType = /^application\/json(?:\s*;\s*charset\s*=\s*(?:utf-8|"utf-8"))?$/i;
const unconfirmed = "We couldn’t confirm whether your request was saved. Please try again. Your details are still here.";

function respond(body: object, status: number, retryAfter?: number) {
  const headers = new Headers({ "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" });
  if (retryAfter !== undefined) headers.set("Retry-After", String(retryAfter));
  return Response.json(body, {
    status,
    headers,
  });
}

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return { status: "invalid" } as const;

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let body = "";
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maximumBodyBytes) return { status: "too-large" } as const;
      body += decoder.decode(value, { stream: true });
    }
    return { status: "parsed", value: JSON.parse(body + decoder.decode()) as unknown } as const;
  } catch {
    return { status: "invalid" } as const;
  } finally {
    void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const config = getConsultationConfig();
  const unavailable = "The consultation service is temporarily unavailable. Please try again.";
  if (!config) return respond({ status: "unavailable", message: unavailable }, 503);
  if (!matchesSiteOrigin(request.headers.get("origin"), config.origin)) {
    const message = config.mode === "local"
      ? `Open ${config.origin}/consultation in your browser and try again.`
      : "Open the consultation form at the site’s configured address and try again.";
    return respond({ status: "invalid", message }, 403);
  }

  const encoding = request.headers.get("content-encoding")?.toLowerCase() ?? "identity";
  if (!jsonType.test(request.headers.get("content-type")?.trim() ?? "") || encoding !== "identity") {
    return respond({ status: "invalid", message: "Send the form as UTF-8 JSON." }, 415);
  }
  const key = request.headers.get("idempotency-key");
  if (!key || !validKey.test(key)) {
    return respond({ status: "invalid", message: "Reload the form and try again." }, 400);
  }
  if (Number(request.headers.get("content-length")) > maximumBodyBytes) {
    return respond({ status: "invalid", message: "The request is too large." }, 413);
  }

  const body = await readBody(request);
  if (body.status === "too-large") return respond({ status: "invalid", message: "The request is too large." }, 413);
  if (body.status !== "parsed") return respond({ status: "invalid", message: "The request contains invalid JSON." }, 400);

  const input = (body.value && typeof body.value === "object" && "source" in body.value && body.value.source === "chat" ? chatSchema : consultationSchema).safeParse(body.value);
  if (!input.success) {
    const fields = Object.fromEntries(input.error.issues.flatMap(({ path: [field] }) => (
      typeof field === "string" && Object.hasOwn(fieldMessages, field)
        ? [[field, fieldMessages[field as keyof typeof fieldMessages]]]
        : []
    )));
    return respond({ status: "invalid", message: "Check your entries and try again.", fields }, 422);
  }

  try {
    // Nginx overwrites this header before forwarding to the loopback listener.
    const result = await saveConsultation(config, input.data, key, request.headers.get("x-consultation-client-ip"));
    if (result.status === "saved") {
      if ("source" in input.data && !result.duplicate && process.env.AI_ENABLED==="true") {
        after(async()=>{ await prepareDraft(result.requestId); });
      }
      return respond({
        ok: true,
        status: "saved",
        notification: "delayed",
        duplicate: result.duplicate,
        message: config.mode === "production"
          ? "Thank you. Your consultation request has been saved."
          : "Your sample request was saved to Supabase.",
      }, 202);
    }
    if (result.status === "conflict") {
      return respond({ status: "conflict", message: "This request key was already used. Check your details and submit again." }, 409);
    }
    if (result.status === "rate-limited") {
      return respond({ status: "rate-limited", message: "Too many consultation requests. Please try again later." }, 429, result.retryAfter);
    }
    if (result.status === "unavailable") return respond({ status: "unavailable", message: unavailable }, 503);
  } catch {
    // A timeout or failed connection can leave the outcome uncertain.
  }

  return respond({ status: "unconfirmed", message: unconfirmed }, 503);
}
