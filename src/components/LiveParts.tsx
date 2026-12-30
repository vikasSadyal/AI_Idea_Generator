"use client";

import { useEffect, useState } from "react";
import { aiOpen, useChecks } from "@/lib/checks";
import { CLOSED, RAISED } from "@/lib/closed";
import type { Idea } from "@/lib/engine";
import { planPrice } from "@/lib/research";
import { moneyPlan, priceOf, rupees, short } from "@/lib/report";
import { firstPage, fresh, readSignals, season, type News } from "@/lib/signals";
import { Card } from "./ReportParts";
import { BarList, Gauge } from "./ReportVisuals";

// Facts read live from other sites, and drawings of numbers we counted. AI writes nothing here.
const BOX = "min-w-0 rounded-2xl bg-wash p-4 leading-snug";
const day = (at: string) => (at ? new Date(at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");
const lakh = (n: number) => n.toLocaleString("en-IN");
const Headlines = ({ items }: { items: News[] }) => <ul className="grid gap-2 lg:grid-cols-2">{items.map(n => <li key={n.url} className={BOX}><a href={n.url} target="_blank" rel="noreferrer nofollow" className="font-semibold underline [overflow-wrap:anywhere]">{n.title}</a><span className="mt-1 block text-base">{[n.from, day(n.at)].filter(Boolean).join(", ")}</span></li>)}</ul>;

// Starts the reading once for each scan.
export function useSignals(idea: Idea) {
  const { phone, busy } = useChecks(), [failed, setFailed] = useState(false), open = aiOpen(idea, phone) && !busy, done = fresh(idea);
  useEffect(() => { let here = true; if (open && !done) void readSignals(idea).then(s => { if (here && !s) setFailed(true); }); return () => { here = false; }; }, [open, done]); // eslint-disable-line react-hooks/exhaustive-deps -- once for each scan, not on every change of the idea
  return { signals: idea.signals ?? null, note: idea.signals ? "" : !open ? "A fresh scan reads this." : failed ? "This couldn't be read just now. Open the report again later." : "Reading it now…" };
}

export function TrendYears({ idea }: { idea: Idea }) {
  const { check } = idea, s = check && season(check.trend?.points, check.at);
  if (!s) return null;
  const top = Math.max(1, ...s.months.map(m => m.n));
  return (
    <Card title="Searches each month, for two years" className="md:col-span-2">
      <div role="img" aria-label={s.months.map(m => `${m.name} ${m.year}: ${m.n}`).join("; ")} className="grid h-44 grid-cols-[repeat(24,minmax(0,1fr))] gap-1 sm:gap-1.5">{s.months.map((m, k) => <span key={k} title={`${m.name} ${m.year}: ${m.n} of 100`} className="flex items-end rounded-lg bg-wash"><i className={`w-full rounded-lg ${k < 12 ? "bg-[#c9a7ff]" : "bg-[linear-gradient(var(--bar-b),var(--bar-a))]"}`} style={{ height: `${Math.max(3, (m.n / top) * 100)}%` }} /></span>)}</div>
      <p className="mt-2 flex justify-between text-base"><span>{s.months[0].name} {s.months[0].year}</span><span>{s.months[12].name} {s.months[12].year}</span><span>{s.months[23].name} {s.months[23].year}</span></p>
      <p className="mt-3 leading-snug">{s.strong.length || s.weak.length ? <>{s.strong.length > 0 && <><strong className="font-semibold">Strong both years: </strong>{s.strong.join(", ")}. </>}{s.weak.length > 0 && <><strong className="font-semibold">Weak both years: </strong>{s.weak.join(", ")}.</>}</> : "No month was clearly strong or weak in both years."} Google Trends in India, from 0 to 100.</p>
    </Card>
  );
}

export function FirstPage({ idea }: { idea: Idea }) {
  const p = firstPage(idea.check);
  if (!p) return null;
  return (
    <Card title="How easy is it to get on Google's first page?" className="md:col-span-2"><div className="grid items-center gap-x-8 gap-y-4 sm:grid-cols-[14rem_1fr]"><div className="text-center"><Gauge score={p.easy} label="How easy" className="mx-auto w-full max-w-56" /><strong className="block text-2xl font-bold leading-none">{p.word}</strong><span className="text-base">{p.easy} of 100</span></div>
      <BarList label="What makes it hard" full={100} rows={[{ name: "Big, well-known sites", n: p.big, shown: `${p.big} of ${p.all}` }, { name: "Pages with all your words in the title", n: p.exact, shown: `${p.exact} of ${p.all}` }, { name: "Google ads on this search", n: p.ads ? p.all : 0, shown: p.ads ? "Yes" : "Not seen" }].map((r, k, all) => ({ ...r, n: (r.n / p.all) * 100, mark: r.n === Math.max(...all.map(x => x.n)) && k < 2 && r.n > 0 }))} /></div>
      <p className="mt-4 text-base">Our own simple rule, from the {p.all} results the scan read. Tools like Ahrefs also count links, so their number can differ.</p></Card>
  );
}

// News, launches and videos.
export function Buzz({ idea }: { idea: Idea }) {
  const { signals: s, note } = useSignals(idea);
  if (!s) return <Card title="News and videos" className="md:col-span-2"><p>{note}</p></Card>;
  const counts = [s.launches && { name: "Launches on Hacker News", n: s.launches.count }, s.videos && { name: "Videos on YouTube, their estimate", n: s.videos.count }, { name: "Apps read in the App Store", n: s.apps?.length ?? 0 }].filter((x): x is { name: string; n: number } => Boolean(x));
  return (
    <>
      <Card title="In the news this year" className="md:col-span-2">{s.news?.length ? <Headlines items={s.news} /> : <p>{s.news ? `We found no news about "${s.words}" in the last year.` : "Google News couldn't be read."}</p>}</Card>
      <Card title="How much is made about this" className="md:col-span-2"><dl className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]">{counts.map(c => <div key={c.name} className={BOX}><dd className="text-3xl font-bold leading-none tabular-nums">{lakh(c.n)}</dd><dt className="mt-1.5 leading-tight">{c.name}</dt></div>)}</dl>
        {[...(s.launches?.top ?? []), ...(s.videos?.top ?? [])].length > 0 && <ul className="mt-4 grid gap-x-8 gap-y-1.5 md:grid-cols-2">{[...(s.launches?.top ?? []), ...(s.videos?.top ?? [])].map(x => <li key={x.url}><a href={x.url} target="_blank" rel="noreferrer nofollow" className="underline [overflow-wrap:anywhere]">{x.title}</a></li>)}</ul>}
        <p className="mt-3 text-base">Found with the words &quot;{s.words}&quot; on {day(s.at)}. Some can be about something else.</p></Card>
    </>
  );
}

export function MarketNews({ idea }: { idea: Idea }) {
  const items = [...(idea.signals?.market ?? []), ...(idea.deep?.more?.reports ?? [])].filter((n, k, all) => all.findIndex(x => x.title === n.title) === k).slice(0, 6);
  if (!items.length) return null;
  return <Card title="What market reports say"><Headlines items={items} /><p className="mt-3 text-base">Headlines from Google News. Companies sell these reports, and their numbers often differ, so open them and look at the country and the year.</p></Card>;
}

// Real apps with real reviews.
export function Apps({ idea }: { idea: Idea }) {
  const s = idea.signals;
  if (!s?.apps?.length) return null;
  const Said = ({ name, items }: { name: string; items: string[] }) => items.length > 0 && <div className="mt-3"><h4 className="font-semibold">{name}</h4><ul className="mt-1 grid gap-1.5">{items.map(x => <li key={x} className="leading-snug [overflow-wrap:anywhere]">&quot;{x}&quot;</li>)}</ul></div>;
  return (
    <Card title="Apps, and what people say about them">
      <BarList label="Number of ratings" rows={s.apps.map(a => ({ name: a.name, n: a.ratings, shown: `${lakh(a.ratings)} ratings` }))} />
      <ul className="mt-5 grid gap-3 md:grid-cols-2">{s.apps.map(a => <li key={a.url} className={BOX}><span className="flex items-start justify-between gap-3"><a href={a.url} target="_blank" rel="noreferrer nofollow" className="min-w-0 text-lg font-semibold leading-tight underline [overflow-wrap:anywhere]">{a.name}</a><span className="shrink-0 text-right"><strong className="block text-2xl font-bold leading-none">{a.stars}</strong><span className="text-base">of 5</span></span></span><span className="mt-1 block text-base">{a.price}</span><Said name="People like" items={a.likes} /><Said name="People complain" items={a.gripes} />{!a.likes.length && !a.gripes.length && <span className="mt-2 block">No long reviews in India lately.</span>}</li>)}</ul>
      <p className="mt-3 text-base">From the App Store in India, with the newest reviews. A complaint is a chance for you. Some apps can do a different job.</p>
    </Card>
  );
}

// What each seller charges, beside your price.
export function SellerPrices({ idea }: { idea: Idea }) {
  const mine = priceOf(idea), rows = (idea.evidence?.examples ?? []).filter(x => x.price).map(x => ({ name: x.name, n: x.price!, shown: rupees(x.price!), mark: false }));
  if (!rows.length) return null;
  return <Card title="Prices side by side"><BarList label="Prices" rows={[...(mine ? [{ name: "You", n: mine, shown: rupees(mine), mark: true }] : []), ...rows].sort((a, b) => b.n - a.n)} /><p className="mt-3 text-base">Read from their Facebook ads. Some sell a different amount for the money.</p></Card>;
}

// The plans on the websites that come up most on Google for this idea, read by the extension.
export function WebPrices({ idea }: { idea: Idea }) {
  const all = idea.check?.prices ?? [], good = all.filter(s => s.plans.length || s.free || s.ask), hidden = all.filter(s => !good.includes(s) && !s.closed), closed = all.filter(s => s.closed);
  if (!all.length) return null;
  return (
    <Card title="Prices on their websites">
      {good.length > 0 && <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{good.map(s => (
        <li key={s.site} className={BOX}>
          <a href={s.url} target="_blank" rel="noreferrer nofollow" className="text-lg font-semibold underline [overflow-wrap:anywhere]">{s.site}</a>
          {s.plans.length > 0 ? <dl className="mt-2 grid gap-1.5">{s.plans.map((p, n) => <div key={n} className="flex items-baseline justify-between gap-4"><dt className="min-w-0 [overflow-wrap:anywhere]">{p.name || "Price"}</dt><dd className="shrink-0 font-semibold tabular-nums">{planPrice(p)}</dd></div>)}</dl> : s.ask && <p className="mt-2">No price on the page. Buyers have to ask for one.</p>}
          {(s.free || s.trial) && <p className="mt-2 text-base">{s.free && s.trial ? "Has a free plan and a free trial." : s.free ? "Has a free plan." : "Has a free trial."}</p>}
        </li>
      ))}</ul>}
      {hidden.length > 0 && <p className={good.length ? "mt-3" : ""}>We found no price on {hidden.map(s => s.site).join(", ")}.</p>}
      {closed.length > 0 && <p className="mt-1">We couldn&apos;t read these websites: {closed.map(s => s.site).join(", ")}.</p>}
      <p className="mt-3 text-base">Read from the top websites on Google for your idea. Open the page before you use a price: plans change, and some sites sell something different.</p>
    </Card>
  );
}

// Where the money of one customer goes.
export function CustomerMoney({ idea }: { idea: Idea }) {
  const m = idea.money, plan = moneyPlan(idea);
  if (!m || !plan) return null;
  const all = priceOf(idea) * (m.orders || 1), cost = m.cost * (m.orders || 1);
  return <Card title="Where one customer's money goes"><BarList label="Money from one customer" rows={[{ name: "They pay you", n: all, shown: rupees(all) }, { name: "Making and sending it", n: cost, shown: rupees(cost) }, { name: "The ad that brought them", n: m.ad, shown: rupees(m.ad) }, { name: plan.each >= 0 ? "You keep" : "You lose", n: Math.abs(plan.each), shown: rupees(Math.abs(plan.each)), mark: true }]} /></Card>;
}

// A rough price for the business, only from the 5-year guess.
export function Worth({ idea }: { idea: Idea }) {
  const more = idea.deep?.more, price = priceOf(idea) || idea.deep?.price?.fair || 0, year = more?.years[4], sales = year && more?.money ? year * price * more.money.orders : 0;
  if (!sales) return null;
  return <Card title="What could it be worth in year 5?"><BarList label="Worth in year 5" rows={[1, 2, 3].map(n => ({ name: `If a buyer pays ${n} ${n === 1 ? "time" : "times"} the yearly sales`, n, shown: short(sales * n), mark: n === 1 }))} /><p className="mt-3 text-base">Only a sum: AI&apos;s number of {short(sales)} sales in year 5, times 1, 2 or 3. It is not an offer, and most new businesses are never sold.</p></Card>;
}

const KIND: [string, RegExp][] = [
  ["food", /food|tiffin|meal|kitchen|restaurant|snack|recipe|chef|grocer|lunch|cake|bak/], ["delivery", /deliver|courier|logistic|truck|parcel/], ["learning", /course|learn|teach|tutor|class|school|exam|student|coach|training/], ["health", /health|doctor|clinic|medic|fitness|gym|yoga|diet|therap/],
  ["travel", /travel|trip|hotel|tour|stay|ride|taxi|bike/], ["money", /loan|pay|invest|bank|finance|insur|tax|invoice/], ["social", /social|chat|community|dating|video|creator|influenc/], ["shop", /shop|store|sell|cloth|fashion|jewel|dress|brand|gift|ecommerce/],
  ["services", /clean|repair|plumb|salon|laundry|home service|maid|wedding|event/], ["software", /app|software|tool|ai\b|saas|crm|automation|bot|job|resume|website/],
];
export function closedFor(idea: Idea) {
  const about = `${idea.base} ${idea.title}`.toLowerCase(), kinds = KIND.filter(([, test]) => test.test(about)).map(([k]) => k);
  const rank = (k: string) => { const n = kinds.indexOf(k); return n < 0 ? 99 : n; };
  return { same: kinds.length > 0 && CLOSED.some(c => rank(c.kind) < 99), list: [...CLOSED].filter(c => !kinds.length || rank(c.kind) < 99).sort((a, b) => rank(a.kind) - rank(b.kind) || Number(b.country === "India") - Number(a.country === "India")).slice(0, 6) };
}
export function Closed({ idea }: { idea: Idea }) {
  const { list } = closedFor(idea);
  if (!list.length) return null;
  return (
    <Card title="Real companies that closed"><ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{list.map(c => <li key={c.name} className={`flex flex-col ${BOX}`}><span className="flex justify-between gap-3"><strong className="text-lg font-semibold leading-tight">{c.name}</strong><span className="shrink-0 tabular-nums">{c.from} to {c.to}</span></span><span className="text-base">{c.country}, {c.kind}</span><span className="mt-2">{c.why}</span><span className="mb-2 mt-2"><strong className="font-semibold">Learn from it: </strong>{c.lesson}</span><a href={c.source} target="_blank" rel="noreferrer nofollow" className="mt-auto text-base underline">Read the source<span className="sr-only"> about {c.name}</span></a></li>)}</ul><p className="mt-3 text-base">Chosen from our short list by the kind of business. Some are not the same as your idea.</p></Card>
  );
}
export function Raised() {
  const sources = RAISED.filter((r, k) => RAISED.findIndex(x => x.source === r.source) === k);
  return <Card title="What other founders raise"><BarList label="Money raised by stage" rows={RAISED.map(r => ({ name: r.stage, n: r.usd, shown: `$${+(r.usd / 1e6).toFixed(1)} million`, mark: r.stage.includes("India") }))} /><p className="mt-3 text-base">The middle size of one round, for companies that did raise money. Most never do, and you need none of it to test this idea. From {sources.map((r, k) => <span key={r.source}>{k > 0 && ", "}<a href={r.source} target="_blank" rel="noreferrer nofollow" className="underline">{r.sourceName}</a> ({r.period})</span>)}.</p></Card>;
}
