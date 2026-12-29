import "server-only";
import { createClient, type User } from "@supabase/supabase-js";
import { isAdmin } from "./admin";
import type { Idea } from "./engine";
import { saveError } from "./errorlog";
import type { Viewing } from "./viewing";

// Every user's account and ideas, for the admin pages only. The secret key can read everything, so it stays in this
// file on the server, and every function checks the admin login first, on your own computer too.
// Lists come one page at a time from the functions in supabase/migrations/20261224160000_admin.sql.
const url = () => process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "", secret = () => process.env.SUPABASE_SECRET_KEY ?? "";
export type Problem = "admin" | "key" | "sql" | "failed";
export type Failed = { problem: Problem };
export type IdeaRow = { user: string; id: string; title: string | null; status: string | null; at: string; email: string | null; score: number | null };
export type AccountRow = { id: string; email: string | null; name: string | null; since: string; last: string | null; ideas: number };
export type Totals = { database: number; files: number; accounts: number; month: number; ideas: number; week: number };
class Stop extends Error { constructor(public problem: Problem) { super(problem); } }

async function open() {
  if (!(await isAdmin())) throw new Stop("admin");
  if (!url() || !secret()) throw new Stop("key");
  return createClient(url(), secret(), { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (to, how) => fetch(to, { ...how, cache: "no-store", signal: AbortSignal.timeout(8000) }) } });
}
async function tried<T>(work: (db: Awaited<ReturnType<typeof open>>) => Promise<T>): Promise<T | Failed> {
  try { return await work(await open()); } catch (error) {
    if (error instanceof Stop) return { problem: error.problem };
    const { code, status, message } = error as { code?: string; status?: number; message?: string };
    if (["PGRST202", "PGRST205", "42501", "42883", "42703"].includes(code ?? "")) return { problem: "sql" };
    if (status === 401 || status === 403 || /api key|jwt/i.test(message ?? "")) return { problem: "key" };
    void saveError({ kind: "Server", message: `Supabase: ${message ?? "no answer"}`, where: "Admin pages" });
    return { problem: "failed" };
  }
}
async function call<T>(name: string, input: object = {}): Promise<T | Failed> {
  return tried(async db => { const { data, error } = await db.rpc(name, input); if (error) throw error; return data as T; });
}
export const listIdeas = (find: string, person: string | null, skip: number, take: number) => call<{ total: number; rows: IdeaRow[] }>("admin_ideas", { find, person, skip, take });
export const listAccounts = (find: string, skip: number, take: number) => call<{ total: number; rows: AccountRow[] }>("admin_accounts", { find, skip, take });

// The totals are asked at most once a minute, because the bar at the top shows them on every admin page.
let kept: { until: number; totals: Totals } | null = null;
export async function readTotals(): Promise<Totals | Failed> {
  if (!(await isAdmin())) return { problem: "admin" };
  if (kept && kept.until > Date.now()) return kept.totals;
  const totals = await call<Totals>("admin_usage");
  if (!("problem" in totals)) kept = { until: Date.now() + 60_000, totals };
  return totals;
}

const text = (v: unknown) => (typeof v === "string" ? v : "");
const personOf = (u: User): Viewing => { const photo = text(u.user_metadata?.avatar_url); return { id: u.id, email: u.email ?? "", name: text(u.user_metadata?.full_name), photo: /^https:\/\/[\w-]+\.googleusercontent\.com\//.test(photo) ? photo : "" }; };
export const oneAccount = (id: string) => tried(async db => { const { data, error } = await db.auth.admin.getUserById(id); if (error) throw error; return personOf(data.user); });
const STEP = 100;
export const ideasOf = (id: string) => tried(async db => {
  const ideas: Record<string, Idea> = {};
  for (let from = 0; ; from += STEP) {
    const { data, error } = await db.from("ideas").select("id,data").eq("user_id", id).order("id").range(from, from + STEP - 1);
    if (error) throw error;
    for (const row of data as { id: string; data: Idea }[]) ideas[row.id] = row.data;
    if (data.length < STEP) return { ideas };
  }
});
export const isId = (id: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
