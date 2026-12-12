import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { URL } from "node:url";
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

const { GET } = await import("../src/app/api/public/knowledge/route.ts");

test("the public knowledge endpoint serves the approved agent handoff", async () => {
  const response = await GET();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /application\/json/);
  const data = await response.json();
  assert.equal(data.business.timezone, "America/Vancouver");
  assert.deepEqual(data.business.workingHours, {
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    start: "08:00", end: "17:00",
  });
  assert.equal(data.pricing.initialConsultationFree, true);
  assert.deepEqual(data.services.map(service => service.id), [
    "workflow-assessment", "opportunity-prioritization", "tool-selection",
    "implementation-support", "team-enablement",
  ]);
  assert.equal(data.links.consultation, "/consultation#consultation-form");
  const example = await readFile(new URL("../knowledge.example.json", import.meta.url), "utf8");
  assert.deepEqual(data, JSON.parse(example));
});
