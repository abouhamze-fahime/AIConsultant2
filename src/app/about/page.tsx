import { ClipboardCheck, MessageCircle, ShieldCheck, TrendingUp } from "lucide-react";
import type { Metadata } from "next";
import { ConsultationCallout, ConsultationLink } from "@/components/sections/consulting";
import { founder } from "@/content/home";

export const metadata: Metadata = {
  title: "About Fahime Abouhamze",
  description: "Meet Fahime Abouhamze and learn how she approaches practical AI consulting for small businesses.",
};

const values = [
  { title: "Clarity", description: "Explain the options, costs and decisions in plain language.", icon: MessageCircle },
  { title: "Trust", description: "Agree what information is needed and how it will be handled.", icon: ShieldCheck },
  { title: "Practical progress", description: "Start with work your team can realistically improve.", icon: TrendingUp },
  { title: "Accountability", description: "Agree who is responsible and how you’ll measure progress.", icon: ClipboardCheck },
];

export default function AboutPage() {
  return (
    <>
      <section className="section subpage-hero about-hero">
        <div className="shell">
          <p className="eyebrow">About your consultant</p>
          <h1>Founder-led AI consulting</h1>
          <p className="lead">I’m {founder.name}. {founder.introduction}</p>
          <ConsultationLink />
        </div>
      </section>
      <section className="section">
        <div className="shell founder-strip about-copy">
          <div><h2>A business-focused approach to AI</h2><p>My background spans management, consulting and technical management of software development teams.</p></div>
          <p className="founder-side">I start by understanding how your team works, what you want to improve and what a manageable first project could look like.</p>
        </div>
      </section>
      <section className="section section--canvas">
        <div className="shell">
          <div className="section-heading"><h2>What guides my work</h2></div>
          <div className="problem-grid">
            {values.map(({ title, description, icon: Icon }) => (
              <article className="problem-card" key={title}>
                <span className="card-icon"><Icon size={22} aria-hidden="true" /></span>
                <h3>{title}</h3><p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="shell about-copy">
          <h2>How work is delivered</h2>
          <p>We start with your business needs and agree the scope, responsibilities, costs and measures of progress before paid work begins.</p>
        </div>
      </section>
      <ConsultationCallout title="Let’s discuss your business challenge" />
    </>
  );
}
