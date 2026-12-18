import "server-only";

import { createHash, createHmac } from "node:crypto";
import { isIP } from "node:net";
import { createClient } from "@supabase/supabase-js";
import type { NormalizedConsultation } from "../schema";

type ConsultationConfig = {
  origin: string;
  supabaseUrl: string;
  secret: string;
} & ({ mode: "local" } | { mode: "production"; rateLimitSecret: string });

function isLoopback(url: URL) {
  return ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
}

export function getConsultationConfig(): ConsultationConfig | null {
  const mode = process.env.SITE_ENV;
  if (mode !== "local" && mode !== "production") return null;

  const secret = process.env.SUPABASE_SECRET_KEY?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!secret || secret.startsWith("sb_publishable_")) return null;

  try {
    const siteUrl = new URL(process.env.SITE_URL ?? "");
    const supabaseUrl = new URL(process.env.SUPABASE_URL ?? "");
    if (siteUrl.username || siteUrl.password || siteUrl.search || siteUrl.hash || siteUrl.pathname !== "/") return null;
    if (supabaseUrl.username || supabaseUrl.password || supabaseUrl.search || supabaseUrl.hash || supabaseUrl.pathname !== "/") return null;
    const config = { origin: siteUrl.origin, supabaseUrl: supabaseUrl.origin, secret };
    if (mode === "production") {
      const rateLimitSecret = process.env.RATE_LIMIT_HASH_SECRET?.trim();
      if (!rateLimitSecret || rateLimitSecret.length < 32) return null;
      if (siteUrl.protocol !== "https:" || isLoopback(siteUrl) || supabaseUrl.protocol !== "https:") return null;
      return { ...config, mode, rateLimitSecret };
    }
    if (!isLoopback(siteUrl) || !["http:", "https:"].includes(siteUrl.protocol)) return null;
    if (supabaseUrl.protocol !== "https:" && !(supabaseUrl.protocol === "http:" && isLoopback(supabaseUrl))) return null;
    return { ...config, mode };
  } catch {
    return null;
  }
}

function normalizeClientIp(value: string | null) {
  if (!value) return null;
  const version = isIP(value);
  if (version === 4) return value;
  if (version === 6 && !value.includes("%")) return new URL(`http://[${value}]`).hostname;
  return null;
}

export async function saveConsultation(
  config: ConsultationConfig,
  input: NormalizedConsultation,
  idempotencyKey: string,
  proxyClientIp: string | null,
) {
  const supabase = createClient(config.supabaseUrl, config.secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (url, options) => fetch(url, { ...options, redirect: "error", cache: "no-store" }) },
  });
  if (config.mode === "production") {
    const { rateLimitSecret } = config;
    const client = normalizeClientIp(proxyClientIp);
    const key = (scope: string, subject: string) => "\\x" + createHmac("sha256", rateLimitSecret)
      .update(JSON.stringify(["consultation-rate-v1", scope, subject]))
      .digest("hex");
    const { data, error } = await supabase.rpc("consume_consultation_rate_limit", {
      p_global_key: key("global-minute", ""),
      p_client_short_key: client ? key("client-quarter-hour", client) : null,
      p_client_daily_key: client ? key("client-day", client) : null,
    }).abortSignal(AbortSignal.timeout(4000));

    const result = Array.isArray(data) && data.length === 1 ? data[0] : null;
    if (error || typeof result?.allowed !== "boolean") return { status: "unavailable" } as const;
    if (!result.allowed) {
      const delay = result.retry_after_seconds;
      if (!Number.isInteger(delay) || delay < 1 || delay > 86400) return { status: "unavailable" } as const;
      return { status: "rate-limited", retryAfter: delay as number } as const;
    }
  }

  const { name, email, businessName, teamSize, mainChallenge, website } = input;
  const context = "source" in input ? {
    language:input.language,tools:input.tools,goal:input.goal,budget:input.budget,timeline:input.timeline,
    notice:"chat-v1", consent:input.consent,
  } : null;
  const fingerprint = createHash("sha256")
    .update(JSON.stringify(["consultation-v1", name, email, businessName, teamSize, mainChallenge, website, ...(context ? [context] : [])]))
    .digest("hex");

  const { data, error } = await supabase.rpc(context ? "save_chat_request" : "save_consultation_request", {
    ...(context ? {p_context:context} : {}),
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

  return { status: "saved", requestId: row.request_id, duplicate: row.outcome === "duplicate_same_payload" } as const;
}
