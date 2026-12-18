import { published } from "@/content/published";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ConsultationForm } from "@/components/sections/consultation-form";
import { consultationLabel, consultationNote } from "@/config/site";
import { getConsultationConfig } from "@/features/consultation/server/supabase";

export const metadata: Metadata = {
  title: "Request a Consultation",
  description: "Explore a free initial AI consulting conversation about a challenge in your business.",
};

export default async function ConsultationPage() {
  await connection();
  const { content: { business, pricing, links } } = await published();
  const hours = business.workingHours;
  const config = getConsultationConfig();
  const mode = config?.mode ?? (process.env.SITE_ENV === "production" ? "unavailable" : "preview");

  return (
    <section className="section section--canvas">
      <div className="shell">
        <div className="consultation-intro">
          <p className="eyebrow">Free initial conversation</p>
          <h1 id="consultation-title">{consultationLabel}</h1>
          <p className="lead">{consultationNote} Tell me a little about your business and the challenge you’d like to explore.</p>
          <p>{business.name} · {hours.days.join(", ")} · {hours.start}–{hours.end} Vancouver time</p>
          {business.email && <p>{business.email}</p>}
          {business.phone && <p>{business.phone}</p>}
          {business.address && <p>{business.address}</p>}
          {pricing.approximateHourlyRate && <p>Consulting starts with an estimate of approximately {pricing.approximateHourlyRate} {pricing.currency} per hour, depending on scope.</p>}
          {links.booking && <a className="text-link" href={links.booking}>Book a meeting</a>}
        </div>
        <ConsultationForm mode={mode} />
      </div>
    </section>
  );
}
