import process from "node:process";
import { createClient } from "@supabase/supabase-js";

export async function deliver(job, env, send = globalThis.fetch) {
  const subject = {
    staff: "New consultation request",
    receipt: "Consultation request received",
    reply: "Your consultation",
  }[job.kind];
  try {
    const response = await send("https://api.resend.com/emails", {
      method: "POST",
      redirect: "error",
      signal: globalThis.AbortSignal.timeout(12000),
      headers: {
        Authorization: "Bearer " + env.RESEND_API_KEY,
        "Content-Type": "application/json",
        "Idempotency-Key": job.id,
      },
      body: JSON.stringify({
        from: env.MAIL_FROM,
        to: [job.recipient || env.STAFF_EMAIL],
        subject,
        text: job.body,
      }),
    });
    if (response.status === 429)
      return job.attempts < 4
        ? { state: "pending", due: new Date(Date.now() + 60000 * job.attempts).toISOString() }
        : { state: "failed" };
    if ([400, 401, 403, 422].includes(response.status)) return { state: "failed" };
    if (response.ok) {
      const { id } = await response.json();
      if (id) return { state: "accepted", provider_id: id };
    }
  } catch {
    /* Provider acceptance is unknown. Reconcile before resending. */
  }
  return { state: "uncertain" };
}

if (import.meta.main) {
  const env = process.env;
  if (env.MAIL_ENABLED !== "true" || !env.RESEND_API_KEY || !env.MAIL_FROM || !env.STAFF_EMAIL)
    throw Error("Delivery disabled or missing mail configuration");
  const db = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY);
  for (let i = 0; i < 20; i++) {
    const { data } = await db.rpc("take_mail").throwOnError();
    if (!data.length) break;
    const job = data[0];
    await db
      .from("mail_outbox")
      .update(await deliver(job, env))
      .eq("id", job.id)
      .eq("state", "sending")
      .throwOnError();
  }
}
