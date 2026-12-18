import { ChatWidget } from "@/components/chat/chat-widget";
import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/layout/site-shell";
import { siteName } from "@/config/site";
import "./globals.css";

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-inter",
});

const workSans = localFont({
  src: "./fonts/worksans-latin.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-work-sans",
});

export const metadata: Metadata = {
  title: { default: siteName, template: `%s | ${siteName}` },
  robots: { index: false, follow: false },
  applicationName: siteName,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${workSans.variable}`}>
      <body>
        <SiteHeader />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <SiteFooter />
        <ChatWidget />
      </body>
    </html>
  );
}
