"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { consultationHref, consultationLabel, navigationLinks } from "@/config/site";

export function SiteNavigation() {
  const pathname = usePathname();

  return <Navigation key={pathname} pathname={pathname} />;
}

function Navigation({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const requestHref = pathname === "/consultation" ? "#consultation-form" : consultationHref;

  useEffect(() => {
    if (!open) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      toggle.current?.focus();
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <>
      <nav aria-label="Main navigation" className="desktop-nav">
        {navigationLinks.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <Link href={requestHref} className="button header-cta">
        {consultationLabel}
      </Link>
      <button
        type="button"
        ref={toggle}
        className="menu-toggle"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        onClick={() => setOpen((current) => !current)}
      >
        {open ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
        <span className="sr-only">Menu</span>
      </button>
      <nav id="mobile-navigation" aria-label="Main navigation" className="mobile-nav" hidden={!open}>
        {navigationLinks.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
        <Link href={requestHref} className="button" onClick={() => setOpen(false)}>
          {consultationLabel}
        </Link>
      </nav>
    </>
  );
}
