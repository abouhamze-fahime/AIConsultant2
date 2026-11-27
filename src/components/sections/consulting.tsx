import { Plus } from "lucide-react";
import Link from "next/link";
import { consultationHref, consultationLabel } from "@/config/site";
import { processSteps } from "@/content/home";

export function ConsultationLink({ inverse = false }: { inverse?: boolean }) {
  return <Link href={consultationHref} className={inverse ? "button button--inverse" : "button"}>{consultationLabel}</Link>;
}

export function ConsultationCallout({ title = "Ready to explore AI for your business?" }: { title?: string }) {
  return (
    <section className="section callout-section">
      <div className="shell">
        <div className="callout">
          <div>
            <h2>{title}</h2>
            <p>Tell me what you’d like to improve. Your initial conversation is free, with no obligation.</p>
          </div>
          <ConsultationLink inverse />
        </div>
      </div>
    </section>
  );
}

export function ProcessSteps() {
  return (
    <ol className="process-grid" role="list">
      {processSteps.map(({ title, description }, index) => (
        <li key={title}>
          <span className="step-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <h3>{title}</h3>
          <p>{description}</p>
        </li>
      ))}
    </ol>
  );
}

type Question = {
  question: string;
  answer: string;
  link?: { href: string; label: string };
};

export function Questions({ heading, items }: { heading: string; items: Question[] }) {
  return (
    <section className="section">
      <div className="shell faq-layout">
        <div>
          <p className="eyebrow">FAQ</p>
          <h2>{heading}</h2>
        </div>
        <div className="faq-list">
          {items.map(({ question, answer, link }) => (
            <details key={question}>
              <summary>{question}<Plus size={20} aria-hidden="true" /></summary>
              <p>{answer}{link && <> See the <Link href={link.href} className="text-link">{link.label.toLowerCase()}</Link>.</>}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
