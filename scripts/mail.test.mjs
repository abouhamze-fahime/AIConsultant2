import test from "node:test";
import assert from "node:assert/strict";
import { deliver } from "./mail-worker.mjs";
test("mail separates acceptance, retry and uncertain delivery", async () => {
  const job = {
    id: "stable",
    body: "Reviewed",
    recipient: "test@example.invalid",
    kind: "reply",
    attempts: 1,
  };
  const accepted = await deliver(job, {}, async (_, options) => {
    assert.equal(options.headers["Idempotency-Key"], "stable");
    assert.equal(JSON.parse(options.body).text, "Reviewed");
    return globalThis.Response.json({ id: "message" });
  });
  assert.equal(accepted.state, "accepted");
  assert.equal((await deliver(job, {}, async () => ({ status: 429 }))).state, "pending");
  assert.equal(
    (
      await deliver(job, {}, async () => {
        throw Error();
      })
    ).state,
    "uncertain",
  );
});
