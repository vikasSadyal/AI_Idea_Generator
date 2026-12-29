import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";

// Everything that breaks, for the Health page. The same error is kept once, with how often and when it came.
// It is in data/errors.json on this computer. Hosts like Vercel don't keep files, so change readErrors and changeErrors when the data moves.
export type SiteError = { id: string; kind: "Browser" | "Server"; message: string; where: string; detail: string; count: number; first: string; last: string; days: Record<string, number>; fixed: boolean };
const FILE = path.join(/* turbopackIgnore: true */ process.env.DATA_FOLDER || path.join(process.cwd(), "data"), "errors.json"), MOST = 300;

// Emails, long numbers, keys and the part of an address after "?" can be private, so they are taken out.
export const tidy = (text: string, most: number) => text.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "(email)").replace(/\?[^\s:)"']*/g, "").replace(/\b[\w-]{32,}\b/g, "(key)").replace(/\d{8,}/g, "(number)").trim().slice(0, most);

export async function readErrors(): Promise<SiteError[]> {
  try { return JSON.parse(await readFile(FILE, "utf8")) as SiteError[]; } catch { return []; }
}
const shared = globalThis as { errorQueue?: Promise<unknown> };
function changeErrors(change: (list: SiteError[]) => SiteError[]) {
  const job = (shared.errorQueue ?? Promise.resolve()).catch(() => {}).then(async () => {
    const list = change(await readErrors()).sort((a, b) => b.last.localeCompare(a.last)).slice(0, MOST);
    await mkdir(path.dirname(FILE), { recursive: true });
    await writeFile(`${FILE}.new`, JSON.stringify(list));
    for (let n = 0; ; n++) try { await rename(`${FILE}.new`, FILE); break; } catch (error) { if (n >= 5) throw error; await new Promise(r => setTimeout(r, 40 * (n + 1))); }
  });
  shared.errorQueue = job;
  return job;
}
export async function saveError({ kind, message, where, detail = "" }: { kind: SiteError["kind"]; message: string; where: string; detail?: string }) {
  const say = tidy(message, 300) || "Unknown error", place = tidy(where, 120), id = createHash("sha256").update(`${kind}\n${say}\n${place}`).digest("hex").slice(0, 12);
  const at = new Date().toISOString(), day = new Date(at).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  await changeErrors(list => {
    const old = list.find(e => e.id === id), days = Object.fromEntries(Object.entries({ ...old?.days, [day]: (old?.days[day] ?? 0) + 1 }).sort().slice(-30));
    // It came again, so it isn't fixed.
    return [{ id, kind, message: say, where: place, detail: tidy(detail, 1500) || old?.detail || "", count: (old?.count ?? 0) + 1, first: old?.first ?? at, last: at, days, fixed: false }, ...list.filter(e => e.id !== id)];
  }).catch(error => console.error("This error wasn't saved:", error));
}
export const markError = (id: string, what: "fixed" | "again" | "delete") => changeErrors(list => (what === "delete" ? list.filter(e => e.id !== id) : list.map(e => (e.id === id ? { ...e, fixed: what === "fixed" } : e))));
