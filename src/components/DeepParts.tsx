"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { aiOpen, scanned, useChecks } from "@/lib/checks";
import { MARKS, SWOT, type Deep } from "@/lib/deep";
import type { Idea } from "@/lib/engine";
import { isOld, isWhole, models, useReport, writeOnce, writeReport } from "@/lib/fullreport";
import { goLogin, needLogin } from "@/lib/login";
import { assumptions, goodSigns, NEXT_90, risksWithFixes, rupees, swotOf } from "@/lib/report";
import { changeIdea } from "@/lib/store";
import { siteOf } from "@/lib/research";
import { GROUPS, pathOf, TOOLS } from "@/lib/tools";
import { track } from "@/lib/track";
import { Icon } from "./Icon";
import { ByAi, FreeVersions, Ledger, Rows } from "./MoreParts";
import { Card } from "./ReportParts";
import { YearBars } from "./ReportVisuals";

const day = (at: string) => new Date(at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

// Says if the report is whole. A scan writes it by itself, and so does opening a scanned idea without one.
export function FullReport({ idea }: { idea: Idea }) {
  const { phone, busy: scanning } = useChecks(), { busy, said, login } = useReport(idea.id), { deep } = idea, [on, setOn] = useState(false);
  useEffect(() => { let here = true; void models().then(list => { if (here) setOn(list.length > 0); }); return () => { here = false; }; }, []);
  const old = isOld(idea), whole = isWhole(idea), half = Boolean(deep && !old && !whole), auto = on && !scanning && scanned(idea);
  useEffect(() => { if (auto) writeOnce(idea); }, [auto, idea]);
  if (!on || !aiOpen(idea, phone)) return null;
  function press() { if (login) goLogin(idea.id); else if (!needLogin(idea.id)) void writeReport(idea.id, whole || old); }
  return (
    <section aria-label="Full report by AI" aria-busy={busy} className={`no-print mt-3 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-3xl p-5 lift-sm ${whole && !busy ? "bg-paper py-3.5" : "bg-butter"}`}>
      <span className={`grid size-11 shrink-0 place-items-center rounded-2xl bg-cover text-white ${busy ? "animate-pulse motion-reduce:animate-none" : ""}`}><Icon name="spark" className="size-6" /></span>
      <p aria-live="polite" className="min-w-0 flex-1 basis-64 pt-1 leading-snug">{busy ? <><strong className="block text-lg font-semibold">AI is writing your report</strong>It takes about a minute, and each part shows as soon as it is ready.</>
        : said ? <><strong className="block text-lg font-semibold">{half ? "A part of the report is missing" : "The report wasn't written"}</strong>{said}</>
        : !deep || half ? <><strong className="block text-lg font-semibold">{half ? "A part of the report is missing" : "Get the full report"}</strong>Competitors, your buyer, tests, money for 5 years, how to build it, risks and what an investor would say.</>
        : old ? <><strong className="block text-lg font-semibold">You scanned again after this report was written</strong>Write it again to use the new numbers.</>
        : <><strong className="font-semibold">Full report ready.</strong> Written by {deep.model} on {day(deep.at)} from your research. AI can be wrong, and it never changes the score.</>}</p>
      <button id="ai-full" className={`btn ${whole ? "" : "btn-main"}`} disabled={busy || Boolean(scanning)} onClick={press}>{busy ? "Writing…" : login ? "Log in" : said ? "Try again" : half ? "Write the rest" : deep ? "Write it again" : "Write the full report"}</button>
    </section>
  );
}

// The whole answer in a few lines.
export function Summary({ idea }: { idea: Idea }) {
  const { deep: d } = idea, good = goodSigns(idea)[0], bad = risksWithFixes(idea)[0], test = assumptions(idea)[0];
  const lines: [string, string, string][] = [
    ["Good news", d?.good || good || "None yet.", "tick"], ["Bad news", d?.bad || bad?.risk || "None seen yet.", "warning"],
    ...(d ? [["Your angle", d.angle, "bulb"], ["The hard part", d.hitch, "lock"], ["Will anyone pay?", d.pay, "rupee"]] as [string, string, string][] : []),
    ["Test this first", d?.first.act ? `${d.first.act}${d.first.measure ? ` Go on if: ${d.first.measure}` : ""}` : `${test.test} Go on if: ${test.pass}.`, "people"],
  ];
  return (
    <Card title={d ? "Should you build it?" : "In short"}>
      {d && <p className="mb-5 max-w-[90ch] text-lg leading-snug">{d.bottom}</p>}
      <dl className="grid gap-x-6 gap-y-4 md:grid-cols-2 xl:grid-cols-3">{lines.filter(([, text]) => text).map(([name, text, icon]) => (
        <div key={name} className="flex min-w-0 gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-lilac text-brand"><Icon name={icon} className="size-5" /></span><div className="min-w-0"><dt className="pt-0.5 font-semibold">{name}</dt><dd className="leading-snug">{text}</dd></div></div>))}</dl>
      {d && <ByAi />}
    </Card>
  );
}

// Who else sells this: counted in the ads, read on Google, and what AI thinks of them.
export function Competitors({ idea }: { idea: Idea }) {
  const { evidence: e, check, deep: d, notRivals = [] } = idea, results = check?.google?.results ?? [], saved = check?.kind === "saved";
  const rivals = d?.rivals.filter(x => !notRivals.includes(x.name)) ?? [];
  const seen = (name: string, site?: string) => {
    const ad = e?.examples.find(x => x.name === name), page = results.find(x => (site ? siteOf(x.url) === site : x.title.toLowerCase().includes(name.toLowerCase())));
    return [ad && `Facebook ads for ${ad.days} days${ad.price ? `, from ₹${ad.price}` : ""}`, page && `On Google's first page`].filter(Boolean).join(". ");
  };
  return (
    <>
      {rivals.length > 0 && <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{rivals.map(x => (
        <Card key={x.name}><h3 className="text-xl [overflow-wrap:anywhere]">{x.name}</h3>{x.site && <a href={`https://${x.site}`} target="_blank" rel="noreferrer nofollow" className="block font-medium underline [overflow-wrap:anywhere]">{x.site}</a>}{seen(x.name, x.site) && <p className="text-base">{seen(x.name, x.site)}</p>}
          <dl className="mt-3 grid gap-2.5 leading-snug">{([["Does well", x.good, "bg-lilac"], ["Weak point", x.weak, "bg-lilac"], ["Your chance", x.chance, "bg-butter"]] as const).map(([name, text, look]) => text && <div key={name} className={`rounded-2xl px-3.5 pb-2 pt-2.5 ${look}`}><dt className="font-semibold">{name}</dt><dd>{text}</dd></div>)}</dl></Card>))}</div>}
      {d?.gap && <div className="report-dark rounded-3xl p-5 text-white"><h3 className="text-xl text-accent">The gap they leave open</h3><p className="mt-1 max-w-[80ch] text-lg leading-snug">{d.gap}</p><p className="mt-3 text-base">Strong and weak points are AI&apos;s opinion. Look at each one yourself.</p></div>}
      <FreeVersions idea={idea} />
      <div className="grid gap-3 lg:grid-cols-2">
        <Card title="At the top of Google">{results.length ? <ol className="grid gap-2">{results.map(x => <li key={x.url} className="rounded-2xl bg-wash px-4 pb-1.5 pt-2.5 leading-snug"><a href={x.url} target="_blank" rel="noreferrer nofollow" className="font-semibold underline [overflow-wrap:anywhere]">{x.title}</a> <span className="block text-base">{siteOf(x.url)}</span>{x.about && <span className="mt-1 block text-base">{x.about}</span>}</li>)}</ol> : <p>A fresh scan reads the first Google results.</p>}</Card>
        <Card title="Advertising on Facebook with these words">{!saved && e && e.examples.length > 0 ? <ul className="grid gap-2">{e.examples.map(x => <li key={x.name} className="flex justify-between gap-4 rounded-2xl bg-wash px-4 pb-1.5 pt-2.5"><strong className="min-w-0 font-semibold [overflow-wrap:anywhere]">{x.name}</strong><span className="shrink-0 tabular-nums">{x.price ? `₹${x.price}, ` : ""}{x.days} days</span></li>)}</ul> : <p>{e?.sellers ? `${e.sellers} sellers in our saved research. A fresh scan shows their names.` : "No sellers counted yet."}</p>}</Card>
      </div>
    </>
  );
}

// What people search for and ask.
export function Demand({ idea }: { idea: Idea }) {
  const { check } = idea, t = check?.trend, g = check?.google, change = t?.yearChange;
  const asked = g?.questions?.filter(q => q.trim().toLowerCase() !== check?.words.trim().toLowerCase()) ?? [];
  if (!t && !g) return <Card><p>A fresh scan reads Google Trends, the questions people ask and what else they search.</p></Card>;
  const chips = (items: string[], look: string) => <ul className="flex flex-wrap gap-2">{items.map(x => <li key={x} className={`rounded-full px-3.5 pb-1 pt-2 leading-tight ${look}`}>{x}</li>)}</ul>;
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Card title="Searches in a year"><div className="flex items-end justify-between gap-4"><p><strong className="block text-5xl font-bold leading-none">{change == null ? "Not known" : `${change > 0 ? "+" : ""}${change}%`}</strong><span className="mt-2 block">{change == null ? "Google shows too few searches, or no yearly change." : `On Google Trends in India, against a year ago${t?.words ? `, for "${t.words}"` : ""}.`}</span></p>{change != null && <YearBars change={change} />}</div></Card>
      <Card title="Do businesses pay for these words?"><p><strong className="block text-3xl font-bold leading-none">{!g ? "Not known" : g.ads ? "Yes" : "No ads seen"}</strong><span className="mt-2 block">{!g ? "Google Search wasn't read." : g.ads ? "We saw ads on Google for these words." : "We saw no Google ads for these words when we looked."}</span></p></Card>
      {t?.rising && t.rising.length > 0 && <Card title="Growing searches">{chips(t.rising, "bg-butter")}</Card>}
      {g?.related && g.related.length > 0 && <Card title="They also search">{chips(g.related, "bg-lilac")}</Card>}
      {asked.length > 0 && <Card title="Questions people ask" className="md:col-span-2"><Rows items={asked} /></Card>}
    </div>
  );
}

// Eight marks as a web: further from the middle is better.
function Radar({ marks }: { marks: Deep["marks"] }) {
  const at = (n: number, far: number) => { const a = (n / marks.length) * Math.PI * 2 - Math.PI / 2; return [150 + Math.cos(a) * far, 120 + Math.sin(a) * far] as const; };
  const ring = (far: number) => marks.map((_, n) => at(n, far).join()).join(" ");
  const name = (id: string) => MARKS.find(([x]) => x === id)?.[1] ?? id;
  return (
    <svg viewBox="-20 0 340 240" role="img" aria-label={marks.map(m => `${name(m.id)}: ${m.score}`).join(", ")} className="mx-auto w-full max-w-lg">
      {[85, 57, 28].map(x => <polygon key={x} points={ring(x)} fill={x === 85 ? "var(--color-wash)" : "none"} stroke="var(--color-line)" strokeWidth="1" />)}
      {marks.map((m, n) => { const [x, y] = at(n, 85); return <line key={m.id} x1="150" y1="120" x2={x} y2={y} stroke="var(--color-line)" strokeWidth="1" />; })}
      <polygon points={marks.map((m, n) => at(n, m.score * .85).join()).join(" ")} fill="rgb(141 122 255 / .4)" stroke="var(--color-brand)" strokeWidth="2.5" strokeLinejoin="round" />
      {marks.map((m, n) => { const [x, y] = at(n, m.score * .85); return <circle key={m.id} cx={x} cy={y} r="3.5" fill="var(--color-brand)" />; })}
      {marks.map((m, n) => { const [x, y] = at(n, 97); return <text key={m.id} x={x} y={y + 4} fontSize="10.5" fontWeight="600" fill="var(--color-ink)" textAnchor={Math.abs(x - 150) < 8 ? "middle" : x > 150 ? "start" : "end"}>{name(m.id)}</text>; })}
    </svg>
  );
}

// The typical buyer, the SWOT boxes and the marks.
export function BuyerAndSwot({ idea }: { idea: Idea }) {
  const { deep: d } = idea, swot = d?.swot ?? swotOf(idea), b = d?.buyer;
  return (
    <>
      {b && <Card title="Your typical buyer"><p className="max-w-[80ch] text-lg leading-snug">{b.who}</p>
        <dl className="mt-3 flex flex-wrap gap-2">{([["Age", b.age], ["Budget", b.budget], ["Find them", b.place]] as const).map(([name, text]) => text && <div key={name} className="rounded-2xl bg-butter px-4 pb-1.5 pt-2.5 leading-snug"><dt className="inline font-semibold">{name}: </dt><dd className="inline">{text}</dd></div>)}</dl>
        <div className="mt-5 grid gap-x-8 gap-y-5 md:grid-cols-3">{([["What bothers them", b.pains], ["What they use today", b.uses], ["What they want", b.wants]] as const).map(([name, items]) => items.length > 0 && <div key={name}><h4 className="mb-2 font-semibold">{name}</h4><Rows items={items} /></div>)}</div><ByAi>A picture by AI, not a real person. Check it with five buyers.</ByAi></Card>}
      <div className="grid gap-3 md:grid-cols-2">{SWOT.map(([id, name], n) => <Card key={id} title={name} className={n === 0 ? "bg-lilac!" : n === 3 ? "bg-butter!" : ""}>{swot[id].length ? <Rows items={swot[id]} /> : <p>Nothing yet.</p>}</Card>)}</div>
      {d && d.marks.length > 2 && <Card title="Eight marks"><div className="grid items-center gap-6 lg:grid-cols-2"><Radar marks={d.marks} />
        <ul className="grid gap-3">{d.marks.map(m => <li key={m.id} className="grid grid-cols-[3rem_1fr] gap-3 leading-snug"><strong className="text-2xl font-bold leading-none tabular-nums">{m.score}</strong><span><strong className="font-semibold">{MARKS.find(([x]) => x === m.id)?.[1]}.</strong> {m.why}<i aria-hidden="true" className="mt-1.5 block h-2 overflow-hidden rounded-full bg-lilac"><i className="block h-full rounded-full bg-cover" style={{ width: `${m.score}%` }} /></i></span></li>)}</ul></div><ByAi>Marks from 0 to 100 are AI&apos;s opinion. They are not part of the score at the top.</ByAi></Card>}
      {d?.nearby && d.nearby.length > 0 && <Card title="Nearby ideas that could be better"><ul className="grid gap-3 md:grid-cols-3">{d.nearby.map(x => <li key={x.idea} className="rounded-2xl bg-wash p-4 leading-snug"><strong className="block font-semibold">{x.idea}</strong><span className="mt-1 block">{x.why}</span>{x.catch && <span className="mt-2 block"><strong className="font-semibold">Harder: </strong>{x.catch}</span>}</li>)}</ul></Card>}
    </>
  );
}

export function PriceGuess({ idea }: { idea: Idea }) {
  const p = idea.deep?.price;
  if (!p) return null;
  return (
    <Card title="What could you charge?"><dl className="grid gap-3 sm:grid-cols-3">{([["Low", p.low, "bg-wash"], ["Start here", p.fair, "bg-sun"], ["High", p.high, "bg-wash"]] as const).map(([name, n, look]) => <div key={name} className={`rounded-2xl px-4 pb-2 pt-3 ${look}`}><dt className="font-semibold">{name}</dt><dd className="text-3xl font-bold leading-tight">{rupees(n)}</dd></div>)}</dl>
      <p className="mt-3 leading-snug">{p.why}</p><div className="mt-3 flex flex-wrap items-center gap-3">{Number(idea.price) !== p.fair && <button className="btn" onClick={() => changeIdea(idea.id, { price: String(p.fair), edited: true })}>Use {rupees(p.fair)}</button>}<p className="pt-1 text-base">A guess by AI. Three sellers&apos; prices tell you more.</p></div></Card>
  );
}

export function NextDays({ idea }: { idea: Idea }) {
  const ai = idea.deep && idea.deep.plan.week.length > 0, p = ai ? idea.deep!.plan : NEXT_90;
  return (
    <><div className="grid gap-3 lg:grid-cols-3">{([["This week", p.week], ["First 30 days", p.month], ["Days 31 to 90", p.quarter]] as const).map(([name, items], n) => (
      <div key={name} className={`min-w-0 rounded-3xl p-5 lift ${n ? "bg-paper" : "report-dark text-white"}`}><h3 className={`mb-3 text-xl ${n ? "" : "text-accent"}`}>{name}</h3><ul className="grid gap-2.5">{items.map(x => <li key={x} className="flex gap-3 leading-snug"><span className={`mt-0.5 size-4.5 shrink-0 rounded-md border-2 ${n ? "border-edge" : "border-accent"}`} />{x}</li>)}</ul></div>))}</div>
    {ai && <p className="text-base">Written by AI for this idea. Change it as you learn.</p>}</>
  );
}

// Everything else that belongs to this idea, and where the facts came from.
export function Kit({ idea }: { idea: Idea }) {
  const { check, evidence: e } = idea, q = encodeURIComponent(check?.words ?? idea.base), live = check?.kind === "live";
  const links: [string, string][] = [
    ...(live && e ? [["Facebook Ad Library", `https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=IN&q=${q}&search_type=keyword_unordered`]] as [string, string][] : []),
    ...(live && check.google ? [["Google Search", `https://www.google.com/search?q=${q}&gl=in`]] as [string, string][] : []), ...(live && check.trend ? [["Google Trends", `https://trends.google.com/trends/explore?geo=IN&q=${q}`]] as [string, string][] : []),
    ...(check?.google?.results ?? []).map((r): [string, string] => [r.title, r.url]),
  ];
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{GROUPS.filter(g => g.id !== "validator").map(g => (
        <Card key={g.id}><h3 className="flex items-center gap-2.5 text-xl"><span className="grid size-10 place-items-center rounded-2xl bg-lilac text-brand"><Icon name={g.icon} className="size-5" /></span>{g.name}</h3>
          <ul className="mt-3 grid gap-1">{TOOLS.filter(t => t.group === g.id).map(t => <li key={t.id}><Link href={pathOf(t.id)} onClick={() => track("step", t.id)} className="flex items-center justify-between gap-3 rounded-xl px-3 pb-1.5 pt-2.5 font-medium hover:bg-tint">{t.name}{idea.written?.[t.id] ? <span className="flex items-center gap-1 text-base"><Icon name="tick" className="mb-1 size-4 text-brand" />Written</span> : <Icon name="open" className="mb-1 size-4 text-brand" />}</Link></li>)}</ul></Card>))}</div>
      <Ledger idea={idea} />
      {links.length > 0 && <Card title="Sources"><p className="mb-3">Read on {day(check!.at)}. Open them and check the facts yourself.</p><ul className="grid gap-x-8 gap-y-1.5 md:grid-cols-2">{links.filter(([, url]) => /^https?:/.test(url)).map(([name, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer nofollow" className="underline [overflow-wrap:anywhere]">{name}</a></li>)}</ul></Card>}
    </>
  );
}
