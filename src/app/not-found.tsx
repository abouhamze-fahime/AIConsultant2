import Link from "next/link";
import { ConsultationLink } from "@/components/sections/consulting";

export default function NotFound() {
  return (
    <section className="section not-found-page">
      <div className="shell">
        <p className="eyebrow">404</p>
        <h1>Page not found</h1>
        <p className="lead">Check the address or return to the homepage to find what you’re looking for.</p>
        <div className="hero-actions">
          <Link href="/" className="button button--outline">Back to home</Link>
          <ConsultationLink />
        </div>
      </div>
    </section>
  );
}
