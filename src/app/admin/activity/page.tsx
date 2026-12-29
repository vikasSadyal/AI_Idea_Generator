import Link from "next/link";
import { connection } from "next/server";
import { CARD, Actions, Tabs, timeOf } from "@/components/AdminParts";
import { Pages } from "@/components/Pages";
import { Refresh } from "@/components/Refresh";
import { TOOLS } from "@/lib/tools";
import { requireAdmin } from "@/lib/admin";
import { pageOf } from "@/lib/pageof";
import { lastDays, readEvents } from "@/lib/eventlog";
import { EVENTS, type EventName, type SiteEvent } from "@/lib/events";

const RANGES = [["1", "Today"], ["7", "7 days"], ["30", "30 days"]];
const SHOW: Record<string, [string, EventName[]]> = {
  all: ["Everything", []], pages: ["Pages", ["view"]], checks: ["Checks", ["check_start", "check_done", "report", "step"]],
  used: ["Tools used", ["pdf", "copy", "edit", "example", "attach", "improve", "ai", "logo", "extension"]], messages: ["Messages", ["message"]], problems: ["Problems", ["error"]],
};
const STEPS: Record<string, string> = Object.fromEntries(TOOLS.map(t => [t.id, t.name]));
const RESULTS: Record<string, string> = { locked: "result behind the plan", go: "Go", weak: "Weak", none: "no data yet", failed: "didn't work" };

// One action as a sentence. Subjects are our own names, never what the person typed.
function says(e: SiteEvent) {
  const [result, subject] = e.detail.split(":");
  if (e.name === "view") return `Opened ${e.path === "/" ? "the home page" : e.path}`;
  if (e.name === "check_done") return subject ? `Checked "${subject}": ${RESULTS[result] ?? result}` : `Finished a check: ${RESULTS[result] ?? result}`;
  if (e.name === "step") return `Opened ${STEPS[e.detail] ?? e.detail}`;
  return e.detail ? `${EVENTS[e.name]}: ${e.detail}` : EVENTS[e.name];
}

export const instant = false; // always read fresh, so opening it can take a moment

export default async function Activity({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  await connection();
  const ask = await searchParams;
  const days = RANGES.some(r => r[0] === ask.days) ? ask.days! : "7", show = Object.hasOwn(SHOW, ask.show ?? "") ? ask.show! : "all";
  const visit = /^[0-9a-f]{16}$/.test(ask.visit ?? "") ? ask.visit! : "";
  const names = SHOW[show][1];
  const events = (await readEvents(lastDays(Number(days)))).filter(e => (!visit || e.visit === visit) && (!names.length || names.includes(e.name))).reverse();
  const { page, size, skip } = pageOf(ask, events.length);
  const to = (change: Record<string, string>) => `/admin/activity?${new URLSearchParams(Object.entries({ days, show, visit, rows: String(size), ...change }).filter(([, v]) => v))}`;
  return (
    <>
      <Actions><Tabs name="Time" links={RANGES.map(([n, text]) => ({ text, href: to({ days: n }), on: n === days }))} /><Refresh /></Actions>
      <Tabs name="What to show" links={Object.entries(SHOW).map(([k, [text]]) => ({ text, href: to({ show: k }), on: k === show }))} />
      <section className={`${CARD} mt-3`}>
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl">{visit ? `Visitor ${visit.slice(0, 4)}` : `${events.length.toLocaleString("en-IN")} actions`}</h2>{visit && <Link href={to({ visit: "" })} className="btn">Show everyone</Link>}</div>
        {events.length ? <div className="mt-3 relative overflow-x-auto"><table className="table"><thead><tr><th>Time</th><th>Visitor</th><th>What they did</th><th>Page</th><th>Device</th></tr></thead><tbody>
          {events.slice(skip, skip + size).map((e, n) => <tr key={`${e.at}-${n}`}><td className="whitespace-nowrap">{timeOf(e.at)}</td><td><Link href={to({ visit: e.visit, show: "all" })} className="font-medium text-brand underline">{e.visit.slice(0, 4)}</Link></td><td className="min-w-52 font-medium">{says(e)}</td><td>{e.path}</td><td>{e.device}</td></tr>)}
        </tbody></table></div> : <p className="mt-3 text-soft">Nothing here for this time.</p>}
        <Pages total={events.length} page={page} size={size} />
      </section>
      <p className="mt-5 max-w-[72ch] text-base text-soft">A visitor is one browser tab. It isn&apos;t linked to an account, so there is no name to show. The words people type aren&apos;t saved, because your Privacy page promises that. You see the subject we matched instead.</p>
    </>
  );
}
