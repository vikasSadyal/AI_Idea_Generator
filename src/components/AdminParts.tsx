import Link from "next/link";
import { admin } from "@/lib/actions";
import { SendButton } from "./SendButton";

export const CARD = "min-w-0 rounded-2xl bg-paper p-5 lift-sm";
export const timeOf = (at: string) => new Date(at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
export const dateOf = (day: string) => new Date(day.length === 10 ? `${day}T12:00:00+05:30` : day).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });

// The buttons of a page. Its title is in the bar at the top.
export const Actions = ({ children }: { children: React.ReactNode }) => <div className="mb-3 flex flex-wrap items-center justify-end gap-3">{children}</div>;
export function Tabs({ name, links }: { name: string; links: { text: string; href: string; on: boolean }[] }) {
  return <nav aria-label={name} className="flex w-fit max-w-full flex-wrap rounded-3xl bg-paper p-1 lift-sm">{links.map(l => <Link key={l.text} href={l.href} aria-current={l.on ? "page" : undefined} className={`rounded-full px-3.5 pb-1 pt-2 font-medium ${l.on ? "bg-cover text-white" : "hover:bg-tint"}`}>{l.text}</Link>)}</nav>;
}
export function Facts({ facts }: { facts: [string, string, string][] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {facts.map(([name, n, note], k) => <div key={name} className={`min-w-0 rounded-2xl p-4 pb-3 lift-sm ${k ? "bg-paper" : "bg-sun"}`}><dt className="pt-1 font-semibold">{name}</dt><dd><strong className="mt-2 block text-4xl font-bold leading-none">{n}</strong><span className="mt-1 block min-h-6 text-base">{note}</span></dd></div>)}
    </dl>
  );
}
export function Bars({ title, note, rows, empty, show = n => n.toLocaleString("en-IN") }: { title: string; note?: string; rows: [string, number][]; empty: string; show?: (n: number) => string }) {
  const most = Math.max(1, ...rows.map(r => r[1]));
  return (
    <section className={CARD}>
      <h2 className="text-xl">{title}</h2>{note && <p className="text-base text-soft">{note}</p>}
      {rows.length ? <ul className="mt-4 grid gap-3">{rows.map(([name, n]) => <li key={name}><span className="flex justify-between gap-4"><span className="min-w-0 truncate" title={name}>{name}</span><strong className="tabular-nums">{show(n)}</strong></span><span className="mt-0.5 block h-2.5 overflow-hidden rounded-full bg-tint/60"><span className="bar-strong block h-full rounded-full" style={{ width: `${(n / most) * 100}%` }} /></span></li>)}</ul> : <p className="mt-4 text-soft">{empty}</p>}
    </section>
  );
}
export function Columns({ title, rows, show = String }: { title: string; rows: [string, number][]; show?: (n: number) => string }) {
  const most = Math.max(1, ...rows.map(r => r[1]));
  return (
    <section className={CARD}>
      <h2 className="text-xl">{title}</h2>
      <div role="img" aria-label={rows.map(([name, n]) => `${name}: ${show(n)}`).join("; ")} className="mt-4 flex h-44 items-end gap-1.5">
        {rows.map(([name, n]) => <span key={name} title={`${name}: ${show(n)}`} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center font-semibold tabular-nums">{rows.length <= 7 && n > 0 && <span>{show(n)}</span>}<i className={`mx-auto block w-full max-w-12 rounded-3xl ${n === most ? "bg-cover" : "stripes"}`} style={{ height: `${(n / most) * 86}%` }} /></span>)}
      </div>
      <p className="mt-2 flex justify-between text-base text-soft"><span>{rows[0][0]}</span><span>{rows.at(-1)![0]}</span></p>
    </section>
  );
}
// A form with one button.
export function Do({ what, id, children, ask, look }: { what: string; id: string; children: React.ReactNode; ask?: string; look?: string }) {
  return <form action={admin}><input type="hidden" name="do" value={what} /><input type="hidden" name="id" value={id} /><SendButton ask={ask} className={look}>{children}</SendButton></form>;
}
// A state as a small coloured label. Green is good, purple needs you, light is quiet.
const LOOKS: Record<string, string> = { Active: "bg-accent", Paid: "bg-accent", Live: "bg-accent", Test: "bg-cover text-white", Waiting: "bg-cover text-white", "Waiting for payment": "bg-cover text-white" };
export const Pill = ({ children }: { children: string }) => <span className={`inline-block whitespace-nowrap rounded-full px-3 pb-0.5 pt-1.5 font-semibold ${LOOKS[children] ?? "bg-tint"}`}>{children}</span>;
// Where people stop: each step is a bar beside the one before.
export function Funnel({ title, rows }: { title: string; rows: [string, number][] }) {
  const first = Math.max(1, rows[0][1]);
  return (
    <section className={CARD}>
      <h2 className="text-xl">{title}</h2>
      <ol className="mt-4 grid grid-cols-5 gap-2">{rows.map(([name, n], k) => {
        const part = Math.round((n / first) * 100);
        return <li key={name} className="flex min-w-0 flex-col text-center leading-tight"><span className="flex h-32 items-end"><i className={`block w-full rounded-2xl ${k ? "bg-bright/70" : "bg-cover"}`} style={{ height: `max(6px, ${part}%)`, opacity: 1 - k * .13 }} /></span><strong className="mt-2 text-xl font-bold tabular-nums">{n.toLocaleString("en-IN")}</strong><span className="text-soft tabular-nums">{part}%</span><span className="mt-1">{name}</span></li>;
      })}</ol>
    </section>
  );
}
