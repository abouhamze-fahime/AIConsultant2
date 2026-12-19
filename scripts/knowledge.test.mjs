import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { URL } from "node:url";
import process from "node:process";
import test from "node:test";

// Resolve the website's tsconfig alias when running outside Next.js.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) {
      return next(new URL("../src/" + specifier.slice(2) + ".ts", import.meta.url).href, context);
    }
    return next(specifier, context);
  },
});

process.env.SITE_KNOWLEDGE_DB = "false";
const { GET } = await import("../src/app/api/public/knowledge/route.ts");

test("the public knowledge endpoint serves the approved agent handoff", async () => {
  const response = await GET();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /application\/json/);
  const data = await response.json();
  assert.equal(data.pricing.initialConsultationFree, true);
  assert.deepEqual(data.services.map(service => service.id), [
    "workflow-assessment", "opportunity-prioritization", "tool-selection",
    "implementation-support", "team-enablement",
  ]);
  assert.ok(data.links.consultation.startsWith("/"));
  const example = await readFile(new URL("../knowledge.example.json", import.meta.url), "utf8");
  assert.deepEqual(data, JSON.parse(example));
});

test("publication strips private fields and requires a complete price", async () => {
  const { defaults, schema } = await import("../src/content/published.ts");
  const parsed = schema.parse({ ...defaults, internal: "private",
    business: { ...defaults.business, secret: "private" },
    services: defaults.services.map(service => ({ ...service, draft: "private" })),
  });
  assert.deepEqual(parsed, defaults);
  assert.equal(schema.safeParse({ ...defaults, pricing: {
    ...defaults.pricing, approximateHourlyRate: 50,
  } }).success, false);
  assert.equal(schema.safeParse({ ...defaults, links: {
    ...defaults.links, booking: "javascript:alert(1)",
  } }).success, false);
});

test("loopback aliases are limited to local mode and the configured port", async () => {
  const { matchesSiteOrigin } = await import("../src/config/site-origin.ts");
  const previous = process.env.SITE_ENV;
  const site = "http://127.0.0.1:3000";
  const alias = "http://localhost:3000";
  try {
    process.env.SITE_ENV = "local";
    assert.ok(matchesSiteOrigin(alias, site));
    assert.ok(matchesSiteOrigin(site, alias));
    for (const origin of [null, "http://localhost:4000", "https://localhost:3000", "http://localhost.example:3000"])
      assert.equal(matchesSiteOrigin(origin, site), false);
    process.env.SITE_ENV = "production";
    assert.equal(matchesSiteOrigin(alias, site), false);
    assert.ok(matchesSiteOrigin(site, site));
  } finally {
    if (previous === undefined) delete process.env.SITE_ENV;
    else process.env.SITE_ENV = previous;
  }
});
