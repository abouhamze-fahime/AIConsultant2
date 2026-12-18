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
          <h2>AI assistant</h2>
          <p>Chat sends your question and browser time zone to our assistant. A temporary session cookie helps connect follow-up questions. The assistant uses published information. When enabled, OpenAI processes question text and recent context for guidance. Online searches use general product topics. Avoid submitting identifying information in chat. Please leave out personal or confidential details.</p>
          <p>Chat sessions normally expire after 30 minutes. We keep anonymous topic counts and usage records. When you confirm a request, we store your details and edited summary in Supabase for expert review. OpenAI may help prepare an assessment. Resend handles email when enabled. Our default retention is 12 months after closure for requests and 12 months for usage, anonymous topics and email history.</p>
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
