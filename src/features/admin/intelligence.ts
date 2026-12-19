import "server-only";
import { z } from "zod";
import { database } from "@/features/admin/db";

async function agent(path: string, body: unknown) {
  const secret = process.env.CHAT_AGENT_SECRET;
  const url = new URL(path, process.env.CHAT_AGENT_URL);
  if (!secret || secret.length < 32 || (url.protocol !== "https:" && url.hostname !== "127.0.0.1"))
    throw Error("Agent unavailable");
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: "Bearer " + secret, "Content-Type": "application/json" },
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(32000),
    body: JSON.stringify(body),
  });
  if (!response.ok) throw Error("Agent unavailable");
  return response.json();
}

export async function embed(input: string[]) {
  return z.array(z.object({ embedding: z.array(z.number()).length(1536) }))
    .length(input.length).parse(await agent("/v1/embeddings", { input }));
}

async function draftAssessment(story: string, rules: string) {
  return z.string().min(1).parse(await agent("/v1/draft", { story, rules }));
}

export async function prepareDraft(id: string) {
  try {
    const db = database();
    const { data: item } = await db
      .from("consultation_requests")
      .select("main_challenge,context,consent_at")
      .eq("id", id)
      .is("closed_at", null)
      .single();
    const { data: config } = await db.from("assistant_settings").select("rules").single();
    if (!item?.consent_at || !config) return false;
    const text = await draftAssessment(
      [item.main_challenge, item.context.goal, item.context.tools].join("\n"),
      config.rules,
    );
    await db
      .from("expert_reviews")
      .update({ ai_draft: text })
      .eq("request_id", id)
      .is("approved_at", null)
      .select("request_id")
      .single()
      .throwOnError();
    return true;
  } catch {
    return false;
  }
}
