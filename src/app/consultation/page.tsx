import type { Metadata } from "next";
import { ConsultationForm } from "@/components/sections/consultation-form";
import { consultationLabel, consultationNote } from "@/config/site";

export const metadata: Metadata = {
  title: "Request a Consultation",
  description: "Explore a free initial AI consulting conversation about a challenge in your business.",
};

export default function ConsultationPage() {
  return (
    <section className="section section--canvas">
      <div className="shell">
        <div className="consultation-intro">
          <p className="eyebrow">Free initial conversation</p>
          <h1 id="consultation-title">{consultationLabel}</h1>
          <p className="lead">{consultationNote} Tell me a little about your business and the challenge you’d like to explore.</p>
        </div>
        <ConsultationForm />
      </div>
    </section>
  );
}
