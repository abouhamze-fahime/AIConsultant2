import { error, log } from "node:console";
import { createServer } from "node:http";
import process from "node:process";
import { URL } from "node:url";
import { parseArgs } from "node:util";
import next from "next";
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import nextEnv from "@next/env";

const { values } = parseArgs({
  options: {
    port: { type: "string", short: "p" },
  },
});
const port = Number(values.port ?? process.env.PORT ?? 3000);
const hostname = "127.0.0.1";

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  error("Choose a port between 1 and 65535.");
  process.exit(1);
}

// The Next.js CLI uses a child worker that restricted Windows sessions can refuse.
// Capture the same dev flag as the CLI before @next/env snapshots the environment.
// Otherwise editing .env.local makes new routes load production manifests.
process.env.__NEXT_DEV_SERVER = "1";
process.env.NODE_ENV = "development";
nextEnv.loadEnvConfig(process.cwd(), true);
process.env.SITE_URL ||= "http://" + hostname + ":" + port;
nextEnv.updateInitialEnv({ SITE_URL: process.env.SITE_URL });
const localAgent = new URL("../../chatbot-backend/src/server.mjs", import.meta.url);
if (!process.env.CHAT_AGENT_URL && existsSync(localAgent)) {
  const { createAgent } = await import(localAgent.href);
  const secret = randomBytes(32).toString("hex");
  const agent = createAgent("http://" + hostname + ":" + port, secret);
  await new Promise(resolve => agent.listen(0, hostname, resolve));
  process.env.CHAT_AGENT_URL = "http://" + hostname + ":" + agent.address().port;
  process.env.CHAT_AGENT_SECRET = secret;
  nextEnv.updateInitialEnv({ CHAT_AGENT_URL: process.env.CHAT_AGENT_URL, CHAT_AGENT_SECRET: secret });
  log("Local chat agent ready");
}
const server = createServer();
const app = next({ dev: true, hostname, port, httpServer: server, turbopack: true });

await app.prepare();
server.on("request", app.getRequestHandler());
server.on("error", (failure) => {
  error(failure.code === "EADDRINUSE"
    ? `Port ${port} is in use. Run npm run dev -- --port with a different port.`
    : failure.message);
  process.exit(1);
});
server.listen(port, hostname, () => {
  log(`Ready at http://${hostname}:${port}`);
});
