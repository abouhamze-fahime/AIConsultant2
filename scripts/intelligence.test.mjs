import { registerHooks } from "node:module";
import { URL } from "node:url";
import test from "node:test";
import process from "node:process";
import assert from "node:assert/strict";

registerHooks({
  resolve(name, context, next) {
    if (name === "server-only") return next("data:text/javascript,export default {}", context);
    if (name.startsWith("@/"))
      return next(new URL("../src/" + name.slice(2) + ".ts", import.meta.url).href, context);
    return next(name, context);
  },
});
const { guidance, searchTopic, redact } = await import("../src/features/admin/intelligence.ts");
const visitor = "Does Zapier support integrations for Acme at private@example.com?";
test("search uses allowlisted topics and excludes personal details", () => {
  assert.equal(searchTopic(visitor), "Zapier current integration capabilities and limitations");
  assert.doesNotMatch(redact(visitor), /@/);
  assert.equal(searchTopic("Our client is Acme, when are you open?"), "");
});
test("search and generation each require a reservation before provider calls", async (t) => {
  Object.assign(process.env, {
    SITE_ENV: "local",
    SITE_URL: "http://127.0.0.1:3000",
    SUPABASE_URL: "http://127.0.0.1:5000",
    SUPABASE_SECRET_KEY: "fixture",
    AI_ENABLED: "true",
    OPENAI_MODEL: "test",
    OPENAI_API_KEY: "fixture",
    INPUT_USD_PER_M: "1",
    OUTPUT_USD_PER_M: "1",
    SEARCH_MAX_CENTS: "2",
    DOCUMENT_SEARCH: "false",
  });
  const calls = [];
  let blocked = false;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (String(url).includes("reserve_ai")) {
      calls.push("reserve");
      return globalThis.Response.json(blocked ? null : "123");
    }
    if (String(url).includes("assistant_usage")) return globalThis.Response.json([]);
    const body = JSON.parse(options.body);
    calls.push(body.tools ? "search" : "answer");
    assert.doesNotMatch(body.input, /@/);
    if (body.tools) assert.doesNotMatch(body.input, /Acme/);
    return globalThis.Response.json({
      status: "completed",
      usage: { input_tokens: 200, output_tokens: 100 },
      output: [
        {
          content: [
            {
              text: "Check the connector.",
              annotations: [{ type: "url_citation", url: "https://example.org/verified" }],
            },
          ],
        },
      ],
    });
  });
  const result = await guidance(visitor, [], "", "", true, 500);
  assert.equal(result.sources[0].title, "example.org");
  assert.deepEqual(calls, ["reserve", "search", "reserve", "answer"]);
  blocked = true;
  await assert.rejects(guidance(visitor, [], "", "", false, 500), /Budget unavailable/);
  assert.equal(calls.at(-1), "reserve");
});
