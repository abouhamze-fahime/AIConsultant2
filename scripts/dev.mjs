import { error, log } from "node:console";
import { createServer } from "node:http";
import process from "node:process";
import { parseArgs } from "node:util";
import next from "next";

const { values } = parseArgs({
  options: {
    port: { type: "string", short: "p" },
  },
});
const port = Number(values.port ?? process.env.PORT ?? 3001);
const hostname = "127.0.0.1";

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  error("Choose a port between 1 and 65535.");
  process.exit(1);
}

// The Next.js CLI uses a child worker that restricted Windows sessions can refuse.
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
