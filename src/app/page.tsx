import { published } from "@/content/published";
import { CircleCheck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ConsultationCallout, ConsultationLink, ProcessSteps, Questions } from "@/components/sections/consulting";
import { consultationNote } from "@/config/site";
import { businessProblems, founder, hero, withIcons } from "@/content/home";

export const metadata: Metadata = {
  title: "Practical AI Consulting for Small Businesses",
  description: "Find where AI could help your team save time on routine work. Explore practical AI consulting for businesses with 5–50 employees.",
};

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { content } = await published();
  const serviceOptions = withIcons(content.services);
  return (
    <>
      <section className="home-hero">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">{hero.audience}</p>
            <h1>{hero.titleLines.map((line) => <span key={line}>{line}{" "}</span>)}</h1>
            <p className="lead">{hero.description}</p>
            <div className="hero-actions">
              <ConsultationLink />
              <Link href="/services" className="button button--outline">Explore services</Link>
            </div>
            <p className="hero-note"><CircleCheck size={17} aria-hidden="true" />{consultationNote}</p>
          </div>
          <div className="hero-visual">
            <div className="hero-photo">
              <Image src="/assets/images/consulting-session.webp" alt="" fill sizes="(min-width: 1280px) 548px, (min-width: 1024px) 45vw, calc(100vw - 40px)" preload />
            </div>
          </div>
        </div>
      </section>

      <section className="section problems-section">
        <div className="shell">
          <div className="section-heading section-heading--center">
            <p className="eyebrow">Everyday workflows</p>
            <h2>Is routine work slowing your business down?</h2>
            <p>Start by looking at the tasks that take time away from the work your team does best.</p>
          </div>
          <div className="problem-grid">
            {businessProblems.map(({ title, description, icon: Icon }) => (
              <article className="problem-card" key={title}>
                <span className="card-icon"><Icon size={22} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--canvas">
        <div className="shell editorial-grid">
          <div className="editorial-photo">
            <Image src="/assets/images/workflow-notes.webp" alt="" fill sizes="(min-width: 1024px) 465px, calc(100vw - 40px)" />
          </div>
          <div>
            <p className="eyebrow">What AI consulting does</p>
            <h2>Start with a workflow you want to improve.</h2>
            <p className="lead">AI consulting helps you identify useful applications of AI, choose an approach that fits your business and put it into practice.</p>
            <p>The right starting point depends on your team, tools and data. Build in human review wherever accuracy and judgment matter.</p>
            <Link href="/services" className="text-link">Explore services</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell services-overview">
          <div className="section-heading">
            <p className="eyebrow">Consulting services</p>
            <h2>How I can help your business</h2>
            <p>Choose an area to explore based on what you want to improve.</p>
            <Link href="/services" className="text-link">View services and process</Link>
          </div>
          <div className="mini-services">
            {serviceOptions.map(({ title, description, icon: Icon }) => (
              <article key={title}>
                <span className="card-icon"><Icon size={22} aria-hidden="true" /></span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section process-section">
        <div className="shell">
          <div className="section-heading">
            <p className="eyebrow">How it works</p>
            <h2>A clear path from idea to implementation</h2>
          </div>
          <ProcessSteps />
        </div>
      </section>

      <section className="section section--canvas">
        <div className="shell founder-strip">
          <div>
            <p className="eyebrow">Founder-led consulting</p>
            <h2>Meet your AI consultant</h2>
            <p className="lead">I’m {founder.name}. {founder.introduction}</p>
            <Link href="/about" className="text-link">About your consultant</Link>
          </div>
          <p className="founder-side">My background spans management, consulting and technical management of software development teams.</p>
        </div>
      </section>

      <Questions heading="Questions you may have" items={content.faq.slice(0,5)} />
      <ConsultationCallout />
    </>
  );
}
