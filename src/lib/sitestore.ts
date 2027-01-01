import "server-only";
import { createClient } from "@supabase/supabase-js";

// The live site's lasting place for messages, payments, counts and errors: two tables in Supabase (supabase/migrations/20270101190000_store.sql).
// Vercel doesn't keep files, so it is used there. On your own computer the data folder is used, so tests never touch real customers.
// STORE=supabase uses the database anywhere.
const url = () => process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "", secret = () => process.env.SUPABASE_SECRET_KEY ?? "";
const wanted = () => process.env.STORE === "supabase" || (Boolean(process.env.VERCEL) && !process.env.DATA_FOLDER);
const open = () => createClient(url(), secret(), { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (to, how) => fetch(to, { ...how, cache: "no-store", signal: AbortSignal.timeout(8000) }) } });

// "files": use the data folder. "database": the tables are there. "none": this host keeps no files, and the tables or the secret key are missing.
// Any other trouble throws, so a short break never looks like "no payments".
export type Place = "files" | "database" | "none";
let found = false, missing = 0; // missing: when to look again
export async function place(): Promise<Place> {
  if (!wanted()) return "files";
  if (!url() || !secret()) return "none";
  if (found) return "database";
  if (missing > Date.now()) return "none";
  const { error } = await open().from("site_store").select("name").limit(1);
  if (error) {
    if (!["PGRST205", "42P01"].includes(error.code)) throw new Error(`Supabase: ${error.message}`);
    missing = Date.now() + 30_000;
    return "none";
  }
  found = true;
  return "database";
}
export const keepsData = async () => (await place()) !== "none";

type Name = "desk" | "errors";
async function row(name: Name): Promise<{ data: unknown; version: number } | null> {
  const { data, error } = await open().from("site_store").select("data,version").eq("name", name).maybeSingle();
  if (error) throw new Error(`Supabase: ${error.message}`);
  return data;
}
export const readStore = async (name: Name) => (await row(name))?.data ?? null;
// Reads, changes and saves. If somebody else saved in between, it starts again from the new data, so "change" can run more than once.
export async function changeStore<T>(name: Name, change: (saved: unknown) => { next: unknown; result: T }): Promise<T> {
  for (let n = 0; n < 8; n++) {
    const old = await row(name), { next, result } = change(old?.data ?? null), db = open().from("site_store");
    const { data, error } = old
      ? await db.update({ data: next, version: old.version + 1, updated_at: new Date().toISOString() }).eq("name", name).eq("version", old.version).select("name")
      : await db.insert({ name, data: next }).select("name");
    if (!error && data.length) return result;
    if (error && error.code !== "23505") throw new Error(`Supabase: ${error.message}`); // 23505: somebody else made the first row
    await new Promise(r => setTimeout(r, 30 + Math.random() * 120 * (n + 1)));
  }
  throw new Error("Too many changes at the same moment.");
}
export async function addEvent(day: string, event: object) {
  const { error } = await open().rpc("site_add_event", { on_day: day, what: event });
  if (error) throw new Error(`Supabase: ${error.message}`);
}
export async function eventsOf(from: string, to: string): Promise<unknown[]> {
  const { data, error } = await open().rpc("site_read_events", { from_day: from, to_day: to });
  if (error) throw new Error(`Supabase: ${error.message}`);
  return data as unknown[];
}
