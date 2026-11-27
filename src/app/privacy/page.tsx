import type { Metadata } from "next";
import { connection } from "next/server";
import { ConsultationLink } from "@/components/sections/consulting";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Learn how AI Consultant handles consultation form entries.",
};

export default async function PrivacyPage() {
  await connection();
  const live = process.env.SITE_ENV === "production";

  return (
    <section className="section privacy-page">
      <div className="shell">
        <div className="reading-width">
          <h1>Privacy</h1>
          {!live && <p className="lead">This notice covers the AI Consultant design preview.</p>}
          <h2>Consultation form</h2>
          {live ? (
            <>
              <p>The form collects your contact details, business information and the challenge you describe. AI Consultant uses this information to review your request and respond about a consultation. Requests are stored in Supabase with restricted access.</p>
              <p>Rate limiting uses temporary counters linked to a derived network identifier. Please leave confidential information out of your request.</p>
            </>
          ) : (
            <p>Use fictional contact details in the consultation preview. In Supabase test mode, sample entries are saved to the configured test database. In browser preview mode, entries stay in the current tab.</p>
          )}
          <ConsultationLink />
        </div>
      </div>
    </section>
  );
}
