import "server-only";

import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { NormalizedConsultation } from "../schema";

type ConsultationConfig = {
  origin: string;
  supabaseUrl: string;
  secret: string;
};

function isLoopback(url: URL) {
  return ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
}

export function getConsultationConfig(): ConsultationConfig | null {
  if (process.env.SITE_ENV !== "local") return null;

  const secret = process.env.SUPABASE_SECRET_KEY?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!secret || secret.startsWith("sb_publishable_")) return null;

  try {
    const siteUrl = new URL(process.env.SITE_URL ?? "");
    const supabaseUrl = new URL(process.env.SUPABASE_URL ?? "");
    if (!isLoopback(siteUrl) || !["http:", "https:"].includes(siteUrl.protocol)) return null;
    if (supabaseUrl.username || supabaseUrl.password || supabaseUrl.search || supabaseUrl.hash || supabaseUrl.pathname !== "/") return null;
    if (supabaseUrl.protocol !== "https:" && !(supabaseUrl.protocol === "http:" && isLoopback(supabaseUrl))) return null;

    return { origin: siteUrl.origin, supabaseUrl: supabaseUrl.origin, secret };
  } catch {
    return null;
  }
}

export async function saveConsultation(
  config: ConsultationConfig,
  input: NormalizedConsultation,
  idempotencyKey: string,
) {
  const supabase = createClient(config.supabaseUrl, config.secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (url, options) => fetch(url, { ...options, redirect: "error", cache: "no-store" }) },
  });
  const { name, email, businessName, teamSize, mainChallenge, website } = input;
  const fingerprint = createHash("sha256")
    .update(JSON.stringify(["consultation-v1", name, email, businessName, teamSize, mainChallenge, website]))
    .digest("hex");

  const { data, error } = await supabase.rpc("save_consultation_request", {
    p_name: name,
    p_email: email,
    p_business_name: businessName,
    p_team_size: teamSize,
    p_main_challenge: mainChallenge,
    p_website: website,
    p_idempotency_key: idempotencyKey,
    p_payload_fingerprint: `\\x${fingerprint}`,
  }).abortSignal(AbortSignal.timeout(8000));

  if (error || !Array.isArray(data) || data.length !== 1) return { status: "unconfirmed" } as const;

  const row = data[0];
  if (row?.outcome === "idempotency_conflict") return { status: "conflict" } as const;
  if (!["created", "duplicate_same_payload"].includes(row?.outcome) || typeof row.request_id !== "string") {
    return { status: "unconfirmed" } as const;
  }

  return { status: "saved", duplicate: row.outcome === "duplicate_same_payload" } as const;
}
