// npm run dev: the light dev server, for a computer with little memory. "npx next dev" still starts the normal one.
import { spawn } from "node:child_process";

const MOST = 5; // starts again this many times in ten minutes, then stops
let next, stopping = false, starts = [];

function start() {
  next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--disable-source-maps", ...process.argv.slice(2)], {
    stdio: "inherit",
    // Next restarts its server by itself when it gets close to this many MB.
    env: { ...process.env, DEV_LIGHT: "1", NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ""} --max-old-space-size=768`.trim(), NEXT_TELEMETRY_DISABLED: "1" },
  });
  const began = Date.now();
  next.on("exit", code => {
    starts = [...starts.filter(t => Date.now() - t < 600_000), Date.now()];
    // Closed by you, or it failed right away (a taken port, a mistake in the settings): don't try again.
    if (stopping || !code || Date.now() - began < 15_000 || starts.length > MOST) process.exit(code ?? 0);
    console.log("\nThe server stopped by itself, probably because memory ran out. Starting it again…\n");
    setTimeout(start, 2000);
  });
}
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => { stopping = true; next.kill(s); setTimeout(() => process.exit(0), 3000).unref(); });
start();
