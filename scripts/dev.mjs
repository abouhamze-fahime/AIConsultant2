import { error, log } from "node:console";
import { createServer } from "node:http";
import process from "node:process";
import { parseArgs } from "node:util";
import next from "next";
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
const server = createServer();
const app = next({ dev: true, hostname, port, httpServer: server, webpack: true });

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
