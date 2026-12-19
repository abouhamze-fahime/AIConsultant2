import { z } from "zod";

const records = z.array(z.object({
  time: z.iso.datetime(), kind: z.string(), version: z.string(),
  refs: z.array(z.string()), web: z.number(), documents: z.number(),
})).max(100);

async function recentAnswers() {
  const { CHAT_AGENT_URL, CHAT_AGENT_SECRET } = process.env;
  if (!CHAT_AGENT_URL || !CHAT_AGENT_SECRET) return;
  try {
    const target = new URL("/v1/answer-sources", CHAT_AGENT_URL);
    if (target.protocol !== "https:" && target.hostname !== "127.0.0.1") return;
    const response = await fetch(target, {
      headers: { Authorization: "Bearer " + CHAT_AGENT_SECRET },
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(3000),
    });
    if (response.ok) return records.parse(await response.json());
  } catch {
    return;
  }
}

export async function AnswerSources() {
  const rows = await recentAnswers();
  if (!rows) return <p role="alert">Source history unavailable. Check the chat agent version and connection.</p>;
  return <>
    <p>The last 100 replies on this agent are kept until restart. Times are in Vancouver time.
      No visitor messages or replies are stored here.</p>
    <p>Rule entries identify published fields read by the chat agent. AI entries show the published keys the model reported using.
      These are checked against the supplied keys, but do not prove individual claims. FAQ numbers follow publication order.
      Document and web counts show available context.</p>
    {!rows.length && <p>No replies yet.</p>}
    {rows.map((row, i) => <article key={i}>
      <strong>{row.kind} · {new Date(row.time).toLocaleString("en-CA", { timeZone: "America/Vancouver" })}</strong>
      <p>Knowledge {row.version} · {row.refs.join(", ") || "No published references recorded"}</p>
      {row.kind === "AI" && <p>{row.documents} document passages · {row.web} web citations</p>}
    </article>)}
  </>;
}
