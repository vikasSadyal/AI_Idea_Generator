import "server-only";
import { createClient } from "@supabase/supabase-js";

// Every idea people typed on this site, for the Trending ideas page. The privacy page says so.
// Only the words of the idea, its newest score and counts leave this file: never a user, a note or a report.
export type Trending = { name: string; people: number; week: number; last: string; score: number | null };
const MOST = 1000, KEEP = 60_000, WEEK = 7 * 86_400_000;
type Row = { user_id: string; base: string | null; at: string | null; score: string | null; updated_at: string };
// An email address, a link or a phone number could say who somebody is, so an idea with one is left out.
const CONTACT = /@|https?:|www\.|\d[\d\s-]{7,}\d/i;

export function countIdeas(rows: Row[], now = Date.now()): Trending[] {
  const found = new Map<string, { people: Set<string>; week: Set<string>; last: string; score: number | null; scored: number }>();
  for (const r of rows) {
    const name = (r.base ?? "").replace(/\s+/g, " ").trim().toLowerCase(), time = Date.parse(r.at ?? r.updated_at);
    if (name.length < 2 || CONTACT.test(name) || Number.isNaN(time) || (!r.at && r.score)) continue; // a score without a check: made from research, not typed
    const one = found.get(name) ?? { people: new Set(), week: new Set(), last: "", score: null, scored: 0 };
    one.people.add(r.user_id); if (now - time < WEEK) one.week.add(r.user_id);
    const day = new Date(time).toISOString().slice(0, 10); if (day > one.last) one.last = day;
    const score = Number(r.score); if (r.score && Number.isFinite(score) && time > one.scored) { one.score = Math.round(score); one.scored = time; }
    found.set(name, one);
  }
  return [...found].map(([name, x]) => ({ name: name.slice(0, 160), people: x.people.size, week: x.week.size, last: x.last, score: x.score }))
    .sort((a, b) => b.people - a.people || (b.score ?? -1) - (a.score ?? -1) || b.last.localeCompare(a.last) || a.name.localeCompare(b.name));
}

// The database is asked at most once a minute, for the newest ideas only.
let kept: { until: number; list: Promise<Trending[]> } | null = null;
export function readTrending(): Promise<Trending[]> {
  if (kept && kept.until > Date.now()) return kept.list;
  const list = ask();
  kept = { until: Date.now() + KEEP, list };
  list.catch(() => { kept = null; });
  return list;
}
async function ask() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "", secret = process.env.SUPABASE_SECRET_KEY ?? "";
  if (!url || !secret) throw new Error("The database isn't set up.");
  const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (to, how) => fetch(to, { ...how, cache: "no-store", signal: AbortSignal.timeout(8000) }) } });
  const { data, error } = await db.from("ideas").select("user_id,base:data->>base,at:data->check->>at,score:data->evidence->>score,updated_at").order("updated_at", { ascending: false }).limit(MOST);
  if (error) throw new Error(error.message);
  return countIdeas(data as unknown as Row[]);
}
