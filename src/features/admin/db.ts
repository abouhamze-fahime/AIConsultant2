import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getConsultationConfig } from "@/features/consultation/server/supabase";

export function database() {
  const config = getConsultationConfig();
  if (!config) throw new Error("Missing website database configuration");
  return createClient(config.supabaseUrl, config.secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (url, options) => fetch(url, { ...options, redirect: "error", cache: "no-store" }) },
  });
}
