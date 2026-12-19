import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import process from "node:process";
import { setTimeout as wait } from "node:timers/promises";
import { createAgent } from "../../chatbot-backend/src/server.mjs";

const origin = "http://127.0.0.1:39148";
const secret = randomBytes(32).toString("hex");
const agent = createAgent(origin, secret);
await new Promise((resolve) => agent.listen(0, "127.0.0.1", resolve));
const app = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "39148"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      SITE_URL: origin,
      SITE_ENV: "local",
      SITE_KNOWLEDGE_DB: "false",
      ASSISTANT_SETTINGS: "false",
      AI_ENABLED: "false",
      CHAT_AGENT_SECRET: secret,
      CHAT_AGENT_URL: "http://127.0.0.1:" + agent.address().port,
    },
  },
);
let cookie = "";
async function ask(message, expectedStatus = 200) {
  const response = await globalThis.fetch(origin + "/api/chat", {
    method: "POST",
    headers: { origin, cookie, "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  assert.equal(response.status, expectedStatus);
  if (!response.ok) return;
  cookie = response.headers.get("set-cookie").split(";")[0];
  return (await response.json()).reply;
}
try {
  for (let i = 0; i < 60; i++) {
    if (await globalThis.fetch(origin).catch(() => null)) break;
    await wait(150);
  }
  assert.match(await ask("What services do you offer?"), /Workflow assessment/);
  assert.match(await ask("Tell me more"), /Understand how work/);
  assert.match(await ask("What time are you open?"), /Vancouver/);
  assert.match(await ask("Do you offer free consultations?"), /free/);
  assert.match(await ask("Do you work on weekends?"), /Friday/);
  assert.match(await ask("How do I book a meeting?"), /What date and time/);
  assert.match(await ask("Where can I find you?"), /reach us/);
  const longMessage = "What are your working hours?".padEnd(5000, "!");
  assert.match(await ask(longMessage), /Vancouver/);
  await ask(longMessage + "!", 422);
} finally {
  app.kill();
  agent.close();
}
