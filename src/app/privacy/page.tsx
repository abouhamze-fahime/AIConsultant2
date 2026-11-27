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
          <p>Use fictional contact details in the consultation preview. In Supabase test mode, sample entries are saved to the configured test database. In browser preview mode, entries stay in the current tab.</p>
          <ConsultationLink />
        </div>
      </div>
    </section>
  );
}
