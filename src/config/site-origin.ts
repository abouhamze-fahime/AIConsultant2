// Treat the two local development addresses as aliases only on the configured port.
export function matchesSiteOrigin(origin: string | null, configured: string) {
  if (origin === configured) return true;
  if (process.env.SITE_ENV !== "local" || !origin) return false;
  const site = new URL(configured);
  if (!["localhost", "127.0.0.1"].includes(site.hostname)) return false;
  site.hostname = site.hostname === "localhost" ? "127.0.0.1" : "localhost";
  return origin === site.origin;
}
