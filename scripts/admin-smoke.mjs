// Run after a production build. Uses only synthetic identities and loopback fixtures.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import process from "node:process";
import { setTimeout as wait } from "node:timers/promises";
const { fetch, FormData } = globalThis;
const id = "39f2d904-05f0-432a-ad65-d8b3c937f2da";
let row, intake;
const fake = createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  res.setHeader("Content-Type", "application/json");
  if (req.url.startsWith("/auth/v1/user")) {
    res.end(JSON.stringify({ id: req.headers.authorization === "Bearer admin" ? id : "other" }));
  } else if (req.url.startsWith("/auth/v1/token")) {
    res.end(
      JSON.stringify({ access_token: "admin", refresh_token: "fixture", expires_in: 3600, user: { id } }),
    );
  } else if (req.url.startsWith("/rest/v1/site_knowledge")) {
    if (body) row = JSON.parse(body);
    res.end(JSON.stringify(row ? [row] : []));
  } else if (req.url.startsWith("/rest/v1/rpc/save_chat_request")) {
    intake = JSON.parse(body);
    res.end(JSON.stringify([{ outcome: "created", request_id: id }]));
  } else res.end("[]");
});
await new Promise((resolve) => fake.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:39147";
const app = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "39147"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      AI_ENABLED: "false",
      SITE_ENV: "local",
      SITE_URL: origin,
      SUPABASE_URL: "http://127.0.0.1:" + fake.address().port,
      SUPABASE_SECRET_KEY: "fixture",
      ADMIN_USER_IDS: id,
      SITE_KNOWLEDGE_DB: "true",
    },
  },
);
const get = (path, cookie = "") => fetch(origin + path, { redirect: "manual", headers: { cookie } });
async function submit(path, html, values, cookie = "") {
  const body = new FormData();
  const action = html.match(/name="(\$ACTION_ID_[^"]+)"/);
  assert.ok(action);
  body.append(action[1], "");
  for (const [key, value] of Object.entries(values)) body.append(key, value);
  return fetch(origin + path, { method: "POST", redirect: "manual", headers: { origin, cookie }, body });
}
try {
  for (let i = 0; i < 60; i++) {
    if (await get("/admin/login").catch(() => null)) break;
    await wait(150);
  }
  for (const cookie of ["", "consultant-admin=other"]) {
    assert.equal((await get("/admin/requests", cookie)).headers.get("location"), "/admin/login");
  }
  const payload = {
    name: "Test",
    email: "test@example.invalid",
    teamSize: "1-4",
    businessName: "Individual",
    source: "chat",
    language: "en",
    mainChallenge: "Automate invoice review",
    tools: "Excel",
  };
  const request = (consent) =>
    fetch(origin + "/api/consultation", {
      method: "POST",
      headers: { origin, "Content-Type": "application/json", "Idempotency-Key": id },
      body: JSON.stringify({ ...payload, consent }),
    });
  assert.equal((await request(false)).status, 422);
  assert.equal(intake, undefined);
  assert.equal((await request(true)).status, 202);
  assert.equal(intake.p_context.tools, "Excel");
  assert.equal(intake.p_context.consent, true);
  assert.equal(intake.p_idempotency_key, id);
  const login = await submit("/admin/login", await (await get("/admin/login")).text(), {
    email: "admin@example.invalid",
    password: "fixture",
  });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  assert.equal(cookie, "consultant-admin=admin");
  const path = "/admin/pricing";
  const html = await (await get(path, cookie)).text();
  assert.match(html, /Approximate hourly rate/);
  const formHtml = html.slice(html.indexOf("</form>") + 7);
  const values = { section: "pricing", revision: "0", rate: "75", currency: "CAD" };
  const result = await submit(path, formHtml, values, cookie);
  assert.match(result.headers.get("location"), /status=saved/);
  const stale = await submit(path, formHtml, values, cookie);
  assert.match(stale.headers.get("location"), /status=conflict/);
  const api = await (await get("/api/public/knowledge")).json();
  assert.equal(api.pricing.approximateHourlyRate, 75);
  assert.equal(api.version, "1.0.1");
  assert.match((await (await get("/consultation")).text()).replaceAll("<!-- -->", ""), /75 CAD/);
} finally {
  app.kill();
  fake.close();
}
