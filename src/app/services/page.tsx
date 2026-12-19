import { published } from "@/content/published";
import type { Metadata } from "next";
import Image from "next/image";
import { ConsultationCallout, ConsultationLink, ProcessSteps, Questions } from "@/components/sections/consulting";
import { withIcons } from "@/content/home";
import { examples } from "@/content/services";

export const metadata: Metadata = {
  title: "Services and Process",
  description: "Explore workflow assessment, tool selection, and implementation support, and see how a practical AI consulting engagement can work.",
};

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const { content } = await published();
  const serviceOptions = withIcons(content.services);
  return (
    <>
      <section className="section subpage-hero">
        <div className="shell subpage-grid">
          <div>
            <p className="eyebrow">Services and process</p>
            <h1>AI consulting that starts with your business</h1>
            <p className="lead">Explore where AI could reduce routine work, make information easier to find and help your team act on it.</p>
            <ConsultationLink />
          </div>
          <div className="subpage-photo">
            <Image src="/assets/images/team-workshop.webp" alt="" fill sizes="(min-width: 1280px) 526px, (min-width: 1024px) 44vw, calc(100vw - 40px)" preload />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-heading">
            <h2>Find the right starting point</h2>
            <p>What makes sense depends on your current workflow, the information available and the outcome you want to achieve.</p>
          </div>
          <div className="service-list">
            {serviceOptions.map(({ title, icon: Icon, activity, outcome, price }) => (
              <article className="service-row" key={title}>
                <div className="service-row-title"><span className="card-icon"><Icon size={22} aria-hidden="true" /></span><h3>{title}</h3></div>
                <div>
                  <p>{activity}</p>
                  {price && <p><strong>Pricing.</strong> {price}</p>}
                  <p><strong>Possible outcome.</strong> {outcome}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section process-section" id="process">
        <div className="shell">
          <div className="section-heading">
            <p className="eyebrow">The consulting process</p>
            <h2>How we work together</h2>
            <p>Before implementation, agree what the project covers, who is responsible and how you’ll evaluate progress.</p>
          </div>
          <ProcessSteps />
        </div>
      </section>

      <section className="section section--canvas">
        <div className="shell">
          <div className="section-heading">
            <p className="eyebrow">Illustrative workflows</p>
            <h2>What practical AI could look like</h2>
          </div>
          <div className="example-grid">
            {examples.map(({ title, approach }) => <article className="example-card" key={title}><h3>{title}</h3><p>{approach}</p></article>)}
          </div>
        </div>
      </section>

      <Questions heading="Before you begin" items={content.faq} />
      <ConsultationCallout title="Start with one business challenge" />
    </>
  );
}
