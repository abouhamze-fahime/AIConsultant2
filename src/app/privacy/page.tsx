import type { Metadata } from "next";
import { ConsultationLink } from "@/components/sections/consulting";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Learn how the AI Consultant website design preview handles sample consultation entries.",
};

export default function PrivacyPage() {
  return (
    <section className="section privacy-page">
      <div className="shell">
        <div className="reading-width">
          <h1>Privacy</h1>
          <p className="lead">This notice covers the AI Consultant design preview.</p>
          <h2>Consultation form</h2>
          <p>The preview checks sample form entries in your browser tab. Use fictional contact details when you test it. A live consultation form and its privacy policy are pending review.</p>
          <ConsultationLink />
        </div>
      </div>
    </section>
  );
}
