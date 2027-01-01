import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { emptyDesk, type Customer, type Desk } from "./desk";
import { dayOf } from "./eventlog";
import { changeStore, place, readStore } from "./sitestore";

// Everything is in data/desk.json on this computer, and in Supabase on the live site (lib/sitestore.ts).
const FILE = path.join(/* turbopackIgnore: true */ process.env.DATA_FOLDER || path.join(process.cwd(), "data"), "desk.json");

const whole = (saved: Partial<Desk>): Desk => ({ ...structuredClone(emptyDesk), ...saved, settings: { ...emptyDesk.settings, ...saved.settings } });
export async function readDesk(): Promise<Desk> {
  const where = await place();
  if (where === "none") return structuredClone(emptyDesk);
  return where === "database" ? whole((await readStore("desk") ?? {}) as Partial<Desk>) : readFromFile();
}
async function readFromFile(): Promise<Desk> {
  let text: string;
  try { text = await readFile(FILE, "utf8"); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return structuredClone(emptyDesk); throw error; }
  const saved = JSON.parse(text) as Partial<Desk>; // a damaged file throws here, so it is never overwritten
  return whole(saved);
}

// Changes wait for each other, so two at the same moment can't lose one. The queue is global because
// Next.js can load this file once for pages and again for API routes.
const shared = globalThis as { deskQueue?: Promise<unknown> };
// On the live site "change" can run again when somebody else saved first, so it must only change the desk it gets.
export async function changeDesk<T>(change: (desk: Desk) => T): Promise<T> {
  const where = await place();
  if (where === "none") throw new Error("There is no place to save this. Run supabase/migrations/20270101190000_store.sql in Supabase.");
  if (where === "database") return changeStore("desk", saved => { const desk = whole((saved ?? {}) as Partial<Desk>), result = change(desk); return { next: desk, result }; });
  const job = (shared.deskQueue ?? Promise.resolve()).catch(() => {}).then(async () => {
    const desk = await readFromFile(), result = change(desk);
    await mkdir(path.dirname(FILE), { recursive: true });
    await writeFile(`${FILE}.new`, JSON.stringify(desk));
    // Windows can hold the file for a moment while something else reads it.
    for (let n = 0; ; n++) {
      try { await rename(`${FILE}.new`, FILE); break; }
      catch (error) { if (n >= 5) throw error; await new Promise(r => setTimeout(r, 40 * (n + 1))); }
    }
    return result;
  });
  shared.deskQueue = job;
  return job;
}
// Adds days to a customer's end date, or to today when it has already passed.
export function addDays(customer: Customer, days: number) {
  const today = dayOf(new Date()), from = customer.until > today ? customer.until : today;
  customer.until = dayOf(new Date(new Date(`${from}T12:00:00+05:30`).getTime() + days * 86_400_000));
}
export const newId = () => crypto.randomUUID().slice(0, 8);
