import "server-only";
import { appendFile, mkdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import type { SiteEvent } from "./events";
import { addEvent, eventsOf, place } from "./sitestore";

// One file a day in data/events on your own computer, and the table site_events in Supabase on the live site (lib/sitestore.ts).
const FOLDER = path.join(/* turbopackIgnore: true */ process.env.DATA_FOLDER || path.join(process.cwd(), "data"), "events");
const FULL = 3_000_000; // letters a day, so nobody can fill the disk
export const dayOf = (at: Date | string) => new Date(at).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const fileOf = (day: string) => path.join(FOLDER, `${day}.jsonl`);

export async function saveEvent(event: SiteEvent) {
  const where = await place();
  if (where === "none") return;
  if (where === "database") return addEvent(dayOf(event.at), event);
  const file = fileOf(dayOf(event.at));
  await mkdir(FOLDER, { recursive: true });
  const size = await stat(file).then(s => s.size, () => 0);
  if (size < FULL) await appendFile(file, `${JSON.stringify(event)}\n`);
}

export const lastDays = (count: number) => Array.from({ length: count }, (_, n) => dayOf(new Date(Date.now() - (count - 1 - n) * 86_400_000)));
export async function readEvents(days: string[]): Promise<SiteEvent[]> {
  const where = await place();
  if (where === "none" || !days.length) return [];
  if (where === "database") return await eventsOf(days[0], days[days.length - 1]) as SiteEvent[];
  const files = await Promise.all(days.map(day => readFile(fileOf(day), "utf8").catch(() => "")));
  return files.flatMap(text => text.split("\n").flatMap(line => { try { return line ? [JSON.parse(line) as SiteEvent] : []; } catch { return []; } }));
}
