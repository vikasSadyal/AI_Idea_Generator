import Link from "next/link";
import { connection } from "next/server";
import { Bars, Columns, Facts, Funnel, Actions, Tabs } from "@/components/AdminParts";
import { Refresh } from "@/components/Refresh";
import { TOOLS } from "@/lib/tools";
import { requireAdmin } from "@/lib/admin";
import { dayOf, lastDays, readEvents } from "@/lib/eventlog";
import { EVENTS, type EventName, type SiteEvent } from "@/lib/events";

const RANGES = [["1", "Today"], ["7", "7 days"], ["30", "30 days"], ["90", "90 days"]];
const STEPS: Record<string, string> = Object.fromEntries(TOOLS.map(t => [t.id, t.name]));
const RESULTS: Record<string, string> = { go: "Go", weak: "Weak", none: "No data yet", failed: "Didn't work" };

const visits = (events: SiteEvent[]) => new Set(events.map(e => e.visit)).size;
function top(events: SiteEvent[], of: (e: SiteEvent) => string, most = 7): [string, number][] {
  const counts = new Map<string, number>();
  for (const e of events) { const key = of(e); if (key) counts.set(key, (counts.get(key) ?? 0) + 1); }
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, most);
}

export const instant = false; // always read fresh, so opening it can take a moment

// Everything here is counted from real visits (lib/track.ts). Nothing is sample data.
export default async function AdminOverview({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requireAdmin();
  await connection();
  const asked = (await searchParams).days ?? "7", range = RANGES.some(r => r[0] === asked) ? asked : "7";
  const days = lastDays(Number(range)), events = await readEvents(days);
  const only = (...names: EventName[]) => events.filter(e => names.includes(e.name));
  const views = only("view"), started = only("check_start"), finished = only("check_done"), errors = only("error");
  const all = visits(events), daily = days.map(day => [day, visits(events.filter(e => dayOf(e.at) === day))] as const);
  const funnel: [string, number][] = [["Visited", all], ["Started a check", visits(started)], ["Finished it", visits(finished)], ["Opened the report", visits(only("report"))], ["Saved or copied something", visits(only("pdf", "copy", "logo"))]];
  const num = (n: number) => n.toLocaleString("en-IN");
  const facts: [string, string, string][] = [["Visits", num(all), "one browser tab is one visit"], ["Pages opened", num(views.length), all ? `${(views.length / all).toFixed(1)} a visit` : ""], ["Ideas checked", num(finished.length), `${finished.filter(e => e.detail.startsWith("go")).length} got Go`], ["Problems", num(errors.length), errors.length ? "see the list below" : "none"]];
  const shortDay = (day: string) => new Date(`${day}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  return (
    <>
      <Actions>
        <Tabs name="Time" links={RANGES.map(([n, text]) => ({ text, href: `/admin?days=${n}`, on: n === range }))} />
        <Refresh />
      </Actions>
      <Facts facts={facts} />

      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        {days.length > 1 && <Columns title="Visits each day" rows={daily.map(([day, n]) => [shortDay(day), n])} />}
        <Funnel title="Where people stop" rows={funnel} />
        <Bars title="Results of checks" rows={top(finished, e => RESULTS[e.detail.split(":")[0]] ?? "")} empty="No checks yet." />
        <Bars title="Subjects people check" note="Our own subject names. What people type is never saved." rows={top(finished, e => e.detail.split(":")[1] ?? "")} empty="No check has matched a subject yet." />
        <Bars title="Pages" rows={top(views, e => e.path, 10)} empty="No pages opened yet." />
        <Bars title="Tools opened" rows={top(only("step"), e => STEPS[e.detail] ?? "")} empty="No tools opened yet." />
        <Bars title="Things people use" rows={top(only("pdf", "copy", "edit", "example", "attach", "improve", "ai", "logo"), e => EVENTS[e.name])} empty="Nothing used yet." />
        <Bars title="Where they come from" note="Other websites that sent people here." rows={top(views.filter((e, n) => views.findIndex(x => x.visit === e.visit) === n), e => e.from || "Direct, or unknown")} empty="No visits yet." />
        <Bars title="Phone or computer" rows={top(views.filter((e, n) => views.findIndex(x => x.visit === e.visit) === n), e => e.device)} empty="No visits yet." />
        <Bars title="Problems" note="Pages that broke in someone's browser." rows={top(errors, e => `${e.path} (${e.detail})`)} empty="No problems seen." />
      </div>

      <p className="mt-6"><Link href="/admin/activity" className="btn btn-main">See every action</Link></p>
    </>
  );
}
