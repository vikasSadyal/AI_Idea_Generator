import { connection } from "next/server";
import { CARD, Actions, Columns, Do, Facts, Tabs, timeOf } from "@/components/AdminParts";
import { Pages } from "@/components/Pages";
import { Refresh } from "@/components/Refresh";
import { readTotals, type Problem } from "@/lib/accounts";
import { adminSetup, requireAdmin } from "@/lib/admin";
import { aiServices } from "@/lib/ai";
import { COMPANY } from "@/lib/company";
import { readErrors } from "@/lib/errorlog";
import { lastDays } from "@/lib/eventlog";
import { keysReady, payMode, webhookReady } from "@/lib/razorpay";
import { place } from "@/lib/sitestore";
import { pageOf } from "@/lib/pageof";

export const instant = false; // always read fresh, so opening it can take a moment

const DATABASE: Record<Problem, string> = { admin: "Log in as admin to check it.", key: "The secret key isn't set, or it is wrong.", sql: "The setup file for the admin pages hasn't been run yet.", failed: "It didn't answer just now." };

export default async function Health({ searchParams }: { searchParams: Promise<{ show?: string; page?: string; rows?: string }> }) {
  await requireAdmin();
  await connection();
  const ask = await searchParams, fixed = ask.show === "fixed";
  const [errors, totals, where] = await Promise.all([readErrors(), readTotals(), place().catch(() => "failed" as const)]), keeps = where === "files" || where === "database";
  const days = lastDays(14), on = (day: string) => errors.reduce((n, e) => n + (e.days[day] ?? 0), 0), open = errors.filter(e => !e.fixed);
  const found = errors.filter(e => e.fixed === fixed), { page, size, skip } = pageOf(ask, found.length);
  const ai = aiServices().map(s => s.name), blank = Object.entries(COMPANY).filter(([, v]) => !v).map(([k]) => k);
  const checks: [string, boolean, string][] = [
    ["Database", !("problem" in totals), "problem" in totals ? DATABASE[totals.problem] : "Supabase answers."],
    ["User login", Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL), process.env.NEXT_PUBLIC_SUPABASE_URL ? "The address is set." : "The Supabase address isn't set, so nobody can log in."],
    ["Admin login", adminSetup() === "on", adminSetup() === "on" ? "It is on." : "Set ADMIN_EMAIL, and an ADMIN_PASSWORD of 10 letters or more."],
    ["AI", ai.length > 0, ai.length ? `Keys are set for ${ai.join(", ")}. This doesn't use up an AI request to test them.` : "No key is set, so the site works without AI."],
    ["Saved data", keeps, where === "database" ? "Messages, payments and activity are saved in Supabase." : where === "files" ? "Saved in the data folder of this computer." : where === "failed" ? "Supabase didn't answer just now." : "Nothing is saved. Run supabase/migrations/20270101190000_store.sql in Supabase, and check that SUPABASE_SECRET_KEY is set."],
    ["Payments", keeps && keysReady() && webhookReady() && payMode() === "live", !keeps ? "Turned off, because payments can't be saved yet. See Saved data above." : !keysReady() ? "The Razorpay keys aren't set." : !webhookReady() ? "The webhook secret isn't set." : payMode() === "live" ? "Razorpay is live." : "Razorpay is in test mode. No real money moves."],
    ["Company details", !blank.length, blank.length ? `Still empty in src/lib/company.ts: ${blank.join(", ")}.` : "All filled in."],
  ];
  const n = (x: number) => x.toLocaleString("en-IN");
  return (
    <>
      <Actions><Tabs name="Which errors" links={[{ text: `To fix (${open.length})`, href: "/admin/health", on: !fixed }, { text: `Fixed (${errors.length - open.length})`, href: "/admin/health?show=fixed", on: fixed }]} /><Refresh /></Actions>
      <Facts facts={[["Errors to fix", n(open.length), open.length ? "different errors" : "nothing to fix"], ["Today", n(on(days[13])), "times something broke"], ["Last 7 days", n(days.slice(7).reduce((s, d) => s + on(d), 0)), "times something broke"], ["Services ready", `${checks.filter(c => c[1]).length} of ${checks.length}`, ""]]} />
      <div className="mt-3 grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className={CARD}>
          <h2 className="text-xl">{fixed ? "Fixed errors" : "Errors to fix"}</h2>
          {found.length ? <ul className="mt-3 grid gap-2">{found.slice(skip, skip + size).map(e => (
            <li key={e.id}><details className="rounded-xl bg-cream">
              <summary className="cursor-pointer px-4 pb-2 pt-3"><strong className="font-semibold [overflow-wrap:anywhere]">{e.message}</strong><span className="block">{e.kind === "Browser" ? "In a visitor's browser" : "On the server"}, {e.where}. {e.count === 1 ? "Once" : `${n(e.count)} times`}, last {timeOf(e.last)}.</span></summary>
              <div className="px-4 pb-4"><p>First seen {timeOf(e.first)}.</p>{e.detail && <pre className="mt-2 max-h-60 overflow-auto rounded-lg bg-paper p-3 text-sm whitespace-pre-wrap [overflow-wrap:anywhere]">{e.detail}</pre>}
                <div className="mt-3 flex flex-wrap gap-3">{e.fixed ? <Do what="error-again" id={e.id}>Not fixed yet</Do> : <Do what="error-fixed" id={e.id} look="btn btn-accent">Mark as fixed</Do>}<Do what="error-delete" id={e.id} ask="Delete this error from the list?">Delete</Do></div></div>
            </details></li>))}</ul> : <p className="mt-2">{fixed ? "Nothing marked as fixed yet." : "No errors. When something breaks on the site, it shows here by itself."}</p>}
          <Pages total={found.length} page={page} size={size} />
          <p className="mt-4">If a fixed error comes back, it moves to the list to fix again. Emails and keys are taken out before saving.</p>
        </section>
        <div className="grid gap-3">
          <section className={CARD}><h2 className="text-xl">Services</h2><ul className="mt-3 grid gap-2">{checks.map(([name, ok, text]) => <li key={name} className="flex items-start gap-3 rounded-xl bg-cream px-4 pb-2 pt-3"><span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><strong className="block font-semibold">{name}</strong>{text}</span><span className={`shrink-0 rounded-full px-3 pb-0.5 pt-1.5 font-semibold ${ok ? "bg-accent" : "bg-cover text-white"}`}>{ok ? "Ready" : "Needs you"}</span></li>)}</ul></section>
          {errors.length > 0 && <Columns title="Errors each day" rows={days.map(d => [new Date(`${d}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short" }), on(d)])} />}
        </div>
      </div>
    </>
  );
}
