import { z } from "zod";
import { business, links, pricing } from "@/content/business";
import { processSteps, questions, services } from "@/content/catalog";
import { serviceQuestions } from "@/content/services";

const text = z.string().trim().min(1).max(2000);
const hours = z.object({
  days: z.array(z.enum(["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"])).min(1).max(7),
  start: z.iso.time({ precision: -1 }),
  end: z.iso.time({ precision: -1 }),
}).refine(value => value.start < value.end && new Set(value.days).size === value.days.length);
export const schema = z.object({
  business: z.object({
    name: text, timezone: z.literal("America/Vancouver"), workingHours: hours,
    email: z.email().optional(), phone: text.optional(), address: text.optional(),
  }),
  services: z.array(z.object({
    id: z.string().regex(/^[a-z0-9-]{1,80}$/), title: text, description: text, activity: text, outcome: text,
  })).min(1).max(100).refine(rows => new Set(rows.map(row => row.id)).size === rows.length),
  pricing: z.object({
    initialConsultationFree: z.literal(true), note: text,
    approximateHourlyRate: z.number().positive().optional(),
    currency: z.string().regex(/^[A-Z]{3}$/).optional(),
  }).refine(p => Boolean(p.currency) === Boolean(p.approximateHourlyRate)),
  faq: z.array(z.object({ question: text, answer: text })).min(1).max(200),
  links: z.object({
    consultation: z.literal(links.consultation), services: z.literal(links.services),
    privacy: z.literal(links.privacy), booking: z.url({ protocol: /^https$/ }).optional(),
  }),
});
export type Content = z.infer<typeof schema>;
export const defaults = schema.parse({ business, services, pricing, links, faq: [...questions, ...serviceQuestions] });

export async function published() {
  let content = defaults;
  let revision = 0;
  if (process.env.SITE_KNOWLEDGE_DB === "true") {
    const { database } = await import("@/features/admin/db");
    const { data, error } = await database().from("site_knowledge").select("revision,content").eq("id",1).maybeSingle();
    if (error) throw new Error("Published knowledge unavailable");
    if (data) {
      content = schema.parse(data.content);
      revision = data.revision;
    }
  }
  return { revision, content };
}

export function publicData({ revision, content }: Awaited<ReturnType<typeof published>>) {
  return { version: "1.0." + revision, ...content, process: processSteps };
}
