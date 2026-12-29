import type { Instrumentation } from "next";

// Next.js calls this when a page, an API or a button breaks on the server. The Health page shows it.
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { saveError } = await import("./lib/errorlog");
  const e = error instanceof Error ? error : new Error(String(error));
  // The stack repeats a long message first, so only the lines that say where are kept.
  await saveError({ kind: "Server", message: `${e.name}: ${e.message}`, where: `${request.method} ${context.routePath || request.path}`, detail: (e.stack ?? "").replace(/^[^]*?(?=\n +at )/, "").trim() });
};
