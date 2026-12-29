"use client";

import { areas, STAGES, type More } from "@/lib/deep";
import type { Idea } from "@/lib/engine";
import { useReport } from "@/lib/fullreport";
import { BOARD, assumptions, moneyPlan, priceOf, rupees, short, type BoardStatus } from "@/lib/report";
import { changeIdea } from "@/lib/store";
import { Icon } from "./Icon";
import { Card } from "./ReportParts";
import { BarList, Gauge } from "./ReportVisuals";

// The parts of the report that come from the second AI answer: areas, tests, market, income, how to build it, risks and the investor's view.
export const Rows = ({ items }: { items: string[] }) => <ul className="grid gap-1.5">{items.map(x => <li key={x} className="flex gap-2.5 leading-snug"><i className="mt-2 size-1.5 shrink-0 rounded-full bg-cover" />{x}</li>)}</ul>;
export const ByAi = ({ children = "Written by AI. It can be wrong." }: { children?: string }) => <p className="mt-3 text-base">{children}</p>;
const Tag = ({ children, strong }: { children: React.ReactNode; strong?: boolean }) => <span className={`shrink-0 self-start whitespace-nowrap rounded-full px-3 pb-0.5 pt-1.5 text-base font-semibold leading-tight ${strong ? "bg-accent text-night" : "bg-tint"}`}>{children}</span>;
const Tiles = ({ items }: { items: [string, string | number, string?][] }) => {
  const known = items.filter(([, value]) => value);
  return <dl className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]">{known.map(([name, value, why], n) => <div key={name} className={`min-w-0 rounded-3xl p-5 pb-4 lift-sm ${n ? "bg-paper" : "bg-sun"}`}><dt className="font-semibold leading-tight">{name}</dt><dd><strong className="mt-2 block text-2xl font-bold leading-tight [overflow-wrap:anywhere]">{value}</strong>{why && <span className="mt-1.5 block leading-snug">{why}</span>}</dd></div>)}</dl>;
};
const BOX = "min-w-0 rounded-2xl bg-wash p-4 leading-snug";

// Stands where a part will be, while AI writes it or when it has to be asked for.
function Coming({ idea, what }: { idea: Idea; what: string }) {
  const { busy } = useReport(idea.id);
  return <Card><p>{busy ? "AI is writing this part now" : "The full report by AI fills this part"}: {what}.</p>{busy ? <div aria-hidden="true" className="mt-4 grid animate-pulse gap-3 motion-reduce:animate-none sm:grid-cols-3">{[0, 1, 2].map(n => <i key={n} className="h-24 rounded-2xl bg-lilac" />)}</div> : <button className="btn btn-main mt-4" onClick={() => document.getElementById("ai-full")?.click()}>Write it now</button>}</Card>;
}
export function Areas({ idea }: { idea: Idea }) {
  const list = idea.deep ? areas(idea.deep) : [];
  if (!list.length) return null;
  return (
    <Card title="Where it is strong, and what holds it back">
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">{list.map((a, n) => (
        <li key={a.name} className={`flex min-w-0 flex-col rounded-2xl p-4 leading-snug ${n ? "bg-wash" : "bg-butter"}`}>
          <strong className="text-center font-semibold">{a.name}</strong><Gauge score={a.score} label={a.name} className="mx-auto mt-2 w-36" /><strong className="text-center text-2xl font-bold leading-none tabular-nums">{a.score}</strong>
          <span className="mt-3">{n === 0 && <strong className="block font-semibold">Fix this first</strong>}{a.block}</span></li>))}</ul>
      <ByAi>From 0 to 100, higher is better. Worked out from AI&apos;s marks and risks below. They are not part of the main score.</ByAi>
    </Card>
  );
}

export const Guessed = ({ more }: { more?: More }) => (more?.guessed.length ? <Card title="AI guessed these. Check them."><Rows items={more.guessed} /></Card> : null);

// Everything that must be true, as a list with a result for each one, and how far the person is.
export function TestBoard({ idea }: { idea: Idea }) {
  const board = idea.board ?? {}, own = idea.deep?.more?.tests ?? [];
  const all = [...own.map(t => ({ ...t, id: `ai ${t.say}` })), ...assumptions(idea)], state = (id: string) => board[id] ?? BOARD[0];
  const done = all.filter(t => state(t.id) === "True" || state(t.id) === "Not true").length, next = all.find(t => state(t.id) === BOARD[0]);
  return (
    <Card title="What must be true">
      <div className="mb-4 grid items-center gap-x-8 gap-y-3 lg:grid-cols-[1fr_auto]">
        <div><p><strong className="text-3xl font-bold leading-none tabular-nums">{done} of {all.length}</strong> found out</p><span aria-hidden="true" className="mt-2 block h-3 overflow-hidden rounded-full bg-tint"><i className="block h-full rounded-full bg-cover" style={{ width: `${(done / all.length) * 100}%` }} /></span></div>
        <dl className="grid grid-cols-4 gap-2 text-center">{BOARD.map(b => <div key={b} className="rounded-2xl bg-wash px-3 pb-1.5 pt-2.5"><dd className="text-xl font-bold leading-none tabular-nums">{all.filter(t => state(t.id) === b).length}</dd><dt className="mt-1 text-base leading-tight">{b}</dt></div>)}</dl>
      </div>
      {next && <p className="mb-4 rounded-2xl bg-butter px-4 pb-2 pt-3 leading-snug"><strong className="font-semibold">Test next: </strong>{next.test}</p>}
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">{all.map(t => (
        <li key={t.id} className={`flex flex-col ${BOX}`}>
          <Tag strong={t.risk === "High"}>{t.risk} risk</Tag><strong className="mt-2.5 font-semibold leading-tight">{t.say}</strong><p className="mt-2">{t.test}</p>
          <dl className="mb-4 mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-base">{([["Time", t.time], ["Go on if", t.pass], ["Stop if", t.stop]] as const).map(([name, text]) => text && <div key={name} className="contents"><dt className="font-semibold">{name}</dt><dd>{text}</dd></div>)}</dl>
          <select aria-label={`Result: ${t.say}`} className="field mt-auto w-full" value={state(t.id)} onChange={x => changeIdea(idea.id, { board: { ...board, [t.id]: x.target.value as BoardStatus } })}>{BOARD.map(b => <option key={b}>{b}</option>)}</select>
        </li>))}</ul>
      {own.length > 0 && <ByAi>{`The first ${own.length} were written by AI for this idea. The rest are the same for every idea.`}</ByAi>}
    </Card>
  );
}

// How old the market is, where to begin, and a first guess for the size.
export function MarketGuess({ idea }: { idea: Idea }) {
  const m = idea.deep?.more?.market, at = m?.stage ? STAGES.indexOf(m.stage) : -1;
  if (!m) return null;
  const same = idea.market?.people === m.people && idea.market.fit === m.fit && idea.market.share === m.share;
  return (
    <>
      {m.people > 0 && m.fit > 0 && m.share > 0 && <Card title="A first guess of the size" className="bg-butter!"><p className="max-w-[90ch] leading-snug">{m.people.toLocaleString("en-IN")} people have this problem. {m.fit}% of them fit, and you could win {m.share}% of those. {m.from}</p>
        {!same && <button className="btn mt-3" onClick={() => changeIdea(idea.id, { market: { people: m.people, fit: m.fit, share: m.share } })}>Go back to these numbers</button>}</Card>}
      <div className="grid gap-3 lg:grid-cols-3">
        {at >= 0 && <Card title="How old is this market?" className="lg:col-span-2"><ol className="mt-5 grid grid-cols-4">{STAGES.map((s, n) => <li key={s} aria-current={n === at ? "step" : undefined} className="relative grid justify-items-center gap-2 text-center before:absolute before:left-0 before:right-0 before:top-3 before:h-1 before:bg-tint first:before:left-1/2 last:before:right-1/2"><i className={`relative size-7 rounded-full border-4 border-white ${n === at ? "bg-accent ring-3 ring-cover" : n < at ? "bg-cover" : "bg-tint"}`} /><span className={n === at ? "font-semibold" : ""}>{s}</span></li>)}</ol>
          <p className="mt-4 leading-snug">{m.why}</p>{m.season && <p className="mt-2 leading-snug"><strong className="font-semibold">Through the year: </strong>{m.season}</p>}</Card>}
        {m.places.length > 0 && <Card title="Start here"><Rows items={m.places} /></Card>}
      </div>
      {m.trends.length > 0 && <Card title="What is changing"><ul className="grid gap-3 md:grid-cols-3">{m.trends.map(x => <li key={x} className={`flex gap-3 ${BOX}`}><Icon name="trend" className="mt-0.5 size-5 shrink-0 text-brand" />{x}</li>)}</ul><ByAi /></Card>}
    </>
  );
}

// Ways to earn, and a first guess for every number in the money part.
export function Income({ idea }: { idea: Idea }) {
  const more = idea.deep?.more, m = more?.money, price = priceOf(idea) || idea.deep?.price?.fair || 0;
  if (!more) return null;
  const plan = m && price ? moneyPlan({ ...idea, price: String(price), money: m }) : null, same = Boolean(m && idea.money && Object.entries(m).every(([k, v]) => idea.money![k as keyof typeof m] === v));
  const years = m && price ? more.years.map(n => n * price * m.orders) : [], top = Math.max(1, ...years);
  return (
    <>
      {more.streams.length > 0 && <Card title="Ways to earn"><ul className="grid gap-3 md:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">{more.streams.map((s, n) => (
        <li key={s.name} className={`min-w-0 rounded-2xl p-4 leading-snug ${n ? "bg-wash" : "bg-butter"}`}><strong className="block text-lg font-semibold leading-tight">{s.name}</strong><span className="block">{s.who}</span>
          <strong className="mt-3 block text-2xl font-bold leading-none">{s.price}</strong>{s.share > 0 && <><span aria-hidden="true" className="mt-3 block h-2.5 overflow-hidden rounded-full bg-paper"><i className="block h-full rounded-full bg-cover" style={{ width: `${s.share}%` }} /></span><span className="mt-1.5 block text-base">About {s.share}% of the income</span></>}
          <span className="mt-2 block">{s.why}</span>{s.step && <span className="mt-2 block"><strong className="font-semibold">First step: </strong>{s.step}</span>}</li>))}</ul>
        {more.extras.length > 0 && <p className="mt-4 leading-snug"><strong className="font-semibold">Sell later: </strong>{more.extras.join(" ")}</p>}<ByAi /></Card>}
      {m && plan && <Card title="A first guess of the money"><dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">{([["Money to start", rupees(m.start)], ["Ad cost for one customer", rupees(m.ad)], ["A customer is worth", `${rupees(plan.value)}, ${plan.ratio.toFixed(1)} times the ad`], ["Money back after", plan.payback ? `${plan.payback} ${plan.payback === 1 ? "month" : "months"}` : "Never, with these numbers"]] as const).map(([name, text], n) => <div key={name} className={`min-w-0 rounded-2xl px-4 pb-2.5 pt-3.5 ${n ? "bg-wash" : "bg-butter"}`}><dt className="leading-tight">{name}</dt><dd className="mt-1 text-xl font-bold leading-tight">{text}</dd></div>)}</dl>
        {years.length > 0 && <><h4 className="mb-3 mt-6 font-semibold">Sales in the first 5 years</h4><ol className="grid grid-cols-5 gap-2 sm:gap-4">{years.map((n, k) => <li key={k} className="grid min-w-0 content-end text-center"><strong className="text-base font-semibold leading-tight">{short(n)}</strong><span aria-hidden="true" className="mt-1.5 flex h-32 items-end rounded-2xl bg-wash"><i className={`w-full rounded-2xl ${k === 4 ? "bg-accent" : "bg-[linear-gradient(var(--bar-b),var(--bar-a))]"}`} style={{ height: `${Math.max(4, (n / top) * 100)}%` }} /></span><span className="mt-1.5">Year {k + 1}</span></li>)}</ol></>}
        {more.moneyWhy && <p className="mt-4 max-w-[90ch] leading-snug">{more.moneyWhy}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">{!same && <button className="btn" onClick={() => changeIdea(idea.id, { money: m, ...(priceOf(idea) ? {} : { price: String(price) }) })}>Go back to these numbers</button>}<p className="pt-1 text-base">At {rupees(price)} for one order. AI guessed the rest, and nobody can promise these sales.</p></div></Card>}
    </>
  );
}

const LAUNCH: Record<"software" | "other", [string, string][]> = {
  software: [["Product Hunt", "https://www.producthunt.com/"], ["Hacker News, Show HN", "https://news.ycombinator.com/show"], ["BetaList", "https://betalist.com/"], ["Indie Hackers", "https://www.indiehackers.com/"], ["AlternativeTo", "https://alternativeto.net/"], ["G2", "https://www.g2.com/"]],
  other: [["Google Business Profile", "https://business.google.com/"], ["WhatsApp Business", "https://business.whatsapp.com/"], ["Justdial", "https://www.justdial.com/"], ["IndiaMART", "https://www.indiamart.com/"], ["Meesho for sellers", "https://supplier.meesho.com/"], ["Amazon for sellers", "https://sell.amazon.in/"]],
};
export function BuildPlan({ idea }: { idea: Idea }) {
  const more = idea.deep?.more;
  if (!more) return <Coming idea={idea} what="how hard it is, what to buy and not make, your first week, and where to launch" />;
  const { build: b } = more;
  return (
    <>
      <Tiles items={[["How hard to build", b.level, b.why], ["First version", b.time, "Keep it to one job."], ["Who you need", b.people && `${b.people} ${b.people === 1 ? "person" : "people"}`, b.roles.join(", ")], ["First income", b.earn], ["Room to grow", b.growth, b.growthWhy]]} />
      {b.use.length > 0 && <Card title="Don't make these yourself"><ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{b.use.map(x => <li key={x.part} className={BOX}><span className="flex items-start justify-between gap-3"><span className="min-w-0">{x.part}<strong className="block text-lg font-semibold leading-tight">{x.use}</strong></span>{x.cost && <Tag strong={x.cost !== "Paid"}>{x.cost}</Tag>}</span><span className="mt-2 block">{x.why}</span>{x.other && <span className="mt-1 block text-base">Or: {x.other}</span>}</li>)}</ul><ByAi>Suggested by AI. Look at the price on their site first.</ByAi></Card>}
      <div className="grid gap-3 lg:grid-cols-2">
        {b.week.length > 0 && <Card title="Build this in the first week"><ol className="grid gap-2">{b.week.map((x, n) => <li key={x} className="flex items-start gap-3 leading-snug"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-cover pt-0.5 text-base font-bold leading-none text-white">{n + 1}</span><span className="pt-1">{x}</span></li>)}</ol></Card>}
        {b.later.length > 0 && <Card title="Change this when you grow"><dl className="grid gap-2">{b.later.map(x => <div key={x.when} className={BOX}><dt className="font-semibold">{x.when}</dt><dd>{x.then}</dd></div>)}</dl></Card>}
      </div>
      {more.wins.length > 0 && <Card title="Done in under a week"><ul className="grid gap-3 md:grid-cols-3">{more.wins.map(x => <li key={x.act} className={BOX}><strong className="block font-semibold">{x.act}</strong><span className="mt-1 block">{x.why}</span>{x.result && <span className="mt-2 block"><strong className="font-semibold">Goal: </strong>{x.result}</span>}</li>)}</ul></Card>}
      <div className="grid gap-3 lg:grid-cols-2">
        {more.channels.length > 0 && <Card title="Where to find buyers"><ol className="grid gap-2">{more.channels.map(x => <li key={x.where} className={BOX}><span className="flex items-start justify-between gap-3"><strong className="min-w-0 font-semibold">{x.where}</strong>{x.cost && <Tag strong={x.cost === "Low"}>{x.cost} cost</Tag>}</span><span className="mt-1 block">{x.why}</span></li>)}</ol></Card>}
        <div className="grid content-start gap-3">{more.partners.length > 0 && <Card title="Who could help you sell"><dl className="grid gap-2">{more.partners.map(x => <div key={x.who} className={BOX}><dt className="font-semibold">{x.who}</dt><dd>{x.why}</dd></div>)}</dl></Card>}
          <Card title="Put it on these sites"><ul className="flex flex-wrap gap-2">{LAUNCH[more.software ? "software" : "other"].map(([name, url]) => <li key={name}><a href={url} target="_blank" rel="noreferrer" className="btn">{name}</a></li>)}</ul></Card></div>
      </div>
      <ByAi />
    </>
  );
}

// Each risk as a number on a 5 by 5 map: to the right is more likely, up hurts more.
export function Risks({ idea }: { idea: Idea }) {
  const more = idea.deep?.more;
  if (!more) return <Coming idea={idea} what="the biggest risks on a map, with what to do about each one" />;
  const look = (n: number) => (n >= 15 ? "bg-cover" : n >= 8 ? "bg-accent" : "bg-lilac");
  return (
    <>
      <Card><div className="grid items-start gap-6 lg:grid-cols-[minmax(0,24rem)_1fr]">
        <div><div role="img" aria-label={more.risks.map((r, n) => `Risk ${n + 1}: likely ${r.likely} of 5, hurts ${r.hurt} of 5`).join("; ")} className="grid grid-cols-5 gap-1.5">{[5, 4, 3, 2, 1].flatMap(hurt => [1, 2, 3, 4, 5].map(likely => <span key={`${hurt}${likely}`} className={`flex aspect-square flex-wrap content-center items-center justify-center gap-0.5 rounded-xl ${look(hurt * likely)}`}>{more.risks.map((r, n) => r.hurt === hurt && r.likely === likely && <b key={n} className="grid size-6 place-items-center rounded-full bg-paper pt-0.5 text-base leading-none shadow-md">{n + 1}</b>)}</span>))}</div>
          <p className="mt-2 flex justify-between gap-4 text-base leading-tight"><span>Up: hurts more</span><span>Right: more likely</span></p></div>
        <ol className="grid gap-2">{more.risks.map((r, n) => <li key={r.risk} className={`flex gap-3 ${BOX}`}><b className={`grid size-8 shrink-0 place-items-center rounded-full pt-0.5 leading-none ${look(r.likely * r.hurt)} ${r.likely * r.hurt >= 15 ? "text-white" : ""}`}>{n + 1}</b><span className="min-w-0 flex-1"><strong className="font-semibold">{r.risk}</strong>{r.fix && <span className="block">What to do: {r.fix}</span>}</span><Tag>{r.kind}</Tag></li>)}</ol>
      </div><ByAi>Placed by AI. Move your time to the dark corner first.</ByAi></Card>
      {more.fails.length > 0 && <Card title="How businesses like this usually fail"><ul className="grid gap-3 md:grid-cols-3">{more.fails.map(x => <li key={x} className={BOX}>{x}</li>)}</ul></Card>}
    </>
  );
}

export function InvestorView({ idea }: { idea: Idea }) {
  const v = idea.deep?.more?.investor;
  if (!v) return null;
  return (
    <>
      {v.line && <div className="report-dark grid gap-x-8 gap-y-5 rounded-3xl p-6 text-white lg:grid-cols-2"><div><h3 className="text-xl">Would an investor pay for this now?</h3>{v.fund && <p className="mt-1 text-4xl font-bold leading-tight text-accent">{v.fund}</p>}<p className="mt-2 text-lg leading-snug">{v.line}</p><p className="mt-3 text-base">AI&apos;s opinion.</p></div>
        {v.change.length > 0 && <div><h3 className="mb-3 text-xl">What would change the answer</h3><ol className="grid gap-2.5">{v.change.map((x, n) => <li key={x} className="flex items-start gap-3 leading-snug"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent pt-0.5 text-base font-bold leading-none text-night">{n + 1}</span><span className="pt-1">{x}</span></li>)}</ol></div>}</div>}
      {v.answers.length > 0 && <Card title="Hard questions, with an answer"><dl className="grid gap-3 lg:grid-cols-2">{v.answers.map(x => <div key={x.ask} className={BOX}><dt className="font-semibold">{x.ask}</dt><dd className="mt-1.5">{x.say}</dd></div>)}</dl><ByAi>Written by AI. Say it in your own words, and only what is true.</ByAi></Card>}
      {(v.buyers.length > 0 || v.drivers.length > 0) && <div className="grid gap-3 md:grid-cols-2">{([["Who could buy this business one day", v.buyers], ["What makes it worth more", v.drivers]] as const).map(([name, items]) => items.length > 0 && <Card key={name} title={name}><Rows items={items} /></Card>)}</div>}
    </>
  );
}

// Free versions of the same thing, counted on GitHub.
export function FreeVersions({ idea }: { idea: Idea }) {
  const more = idea.deep?.more;
  if (!more?.software || !more.code) return null;
  return (
    <Card title="Free versions anyone can use">
      {more.code.length > 1 && <div className="mb-4"><BarList label="Stars on GitHub" rows={more.code.map(x => ({ name: x.name, n: x.stars, shown: `${x.stars.toLocaleString("en-IN")} stars` }))} /></div>}
      {more.code.length ? <ul className="grid gap-2 lg:grid-cols-2">{more.code.map(x => <li key={x.url} className={`flex justify-between gap-4 ${BOX}`}><span className="min-w-0"><a href={x.url} target="_blank" rel="noreferrer nofollow" className="font-semibold underline [overflow-wrap:anywhere]">{x.name}</a><span className="block text-base [overflow-wrap:anywhere]">{x.about}</span></span><span className="shrink-0 text-right"><strong className="block text-lg font-bold leading-tight tabular-nums">{x.stars.toLocaleString("en-IN")}</strong><span className="text-base">stars</span></span></li>)}</ul> : <p>We found none on GitHub for these words. There can still be some under another name.</p>}
      <p className="mt-3 text-base">Read from GitHub, most stars first. {more.code.length > 0 && "Some do a different job. If one does the same job, sell help, setup or a version for one kind of customer."}</p>
    </Card>
  );
}

// Every number in the report, and where it came from.
export function Ledger({ idea }: { idea: Idea }) {
  const { evidence: e, check, deep: d } = idea, more = d?.more, live = check?.kind === "live", say = (at?: string) => (at ? new Date(at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");
  const scan = say(check?.at), ai = say(d?.at), from = live ? "Facebook ads" : "Our saved research", change = check?.trend?.yearChange;
  const rows = ([
    e?.sellers && ["Sellers who advertise", e.sellers, from, scan, "Counted"], e?.sellers && ["Sellers with ads for 60 days or more", e.lasting, from, scan, "Counted"], e?.sellers && ["Oldest ad", `${e.oldest} days`, from, scan, "Counted"], e?.price && ["Usual price of sellers", `₹${e.price}`, from, scan, "Counted"],
    change != null && ["Searches in a year", `${change > 0 ? "+" : ""}${change}%`, "Google Trends", scan, "Counted"], check?.google?.results?.length && ["Sites read at the top of Google", check.google.results.length, "Google Search", scan, "Counted"],
    more?.code?.length && ["Most stars on a free version", more.code[0].stars.toLocaleString("en-IN"), "GitHub", ai, "Counted"], priceOf(idea) && ["Your price", rupees(priceOf(idea)), ...(priceOf(idea) === d?.price?.fair ? [d.model, ai, "Guess"] : priceOf(idea) === e?.price ? [from, scan, "Counted"] : ["You", "", "Typed"])], idea.paid && ["Paid orders", idea.paid, "You", "", "Typed"],
    d?.price && ["Price to start with", rupees(d.price.fair), d.model, ai, "Guess"], more?.market.people && ["People with this problem", more.market.people.toLocaleString("en-IN"), d!.model, ai, "Guess"], more?.money && ["Ad cost for one customer", rupees(more.money.ad), d!.model, ai, "Guess"], more?.money && ["Money to start", rupees(more.money.start), d!.model, ai, "Guess"],
  ] as (false | 0 | "" | null | undefined | [string, string | number, string, string, string])[]).filter(x => Array.isArray(x));
  if (!rows.length) return null;
  return (
    <Card title="Where each number comes from"><p className="mb-3">{rows.filter(r => r[4] === "Counted").length} of {rows.length} were counted. AI worked out the others, so test those before you trust them.</p>
      <div className="overflow-x-auto"><table className="table"><thead><tr><th>What</th><th className="num">Number</th><th>From</th><th>Date</th><th>How sure</th></tr></thead><tbody>{rows.map(([what, n, by, at, kind]) => <tr key={what}><td>{what}</td><td className="num">{n}</td><td>{by}</td><td className="whitespace-nowrap">{at}</td><td><Tag strong={kind === "Guess"}>{kind === "Guess" ? "AI's research" : kind}</Tag></td></tr>)}</tbody></table></div></Card>
  );
}
