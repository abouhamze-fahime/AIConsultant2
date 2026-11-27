import Link from "next/link";
import { consultationHref, consultationLabel, navigationLinks, siteName } from "@/config/site";
import { SiteNavigation } from "./site-navigation";

function Wordmark() {
  return (
    <Link href="/" className="wordmark">
      <span className="wordmark-icon" aria-hidden="true">AI</span>
      <span>AI <span className="wordmark-light">Consultant</span></span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <div className="shell header-inner">
        <Wordmark />
        <SiteNavigation />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-main">
          <div>
            <Wordmark />
            <p>Practical AI for your business.</p>
          </div>
          <nav aria-label="Footer navigation" className="footer-nav">
            {navigationLinks.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
            <Link href={consultationHref}>{consultationLabel}</Link>
          </nav>
        </div>
        <div className="footer-meta">
          <span>© {new Date().getFullYear()} {siteName}</span>
          <Link href="/privacy">Privacy policy</Link>
        </div>
      </div>
    </footer>
  );
}
