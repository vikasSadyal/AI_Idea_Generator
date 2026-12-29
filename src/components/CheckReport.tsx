"use client";

import { useState } from "react";
import { copyTexts, makeIdea, verdictFor, type Idea } from "@/lib/engine";
import { ANSWERS, answers, goodSigns, interview, investorChecks, priceOf, risksWithFixes, rupees, scoreParts, signalFor, stages, toughQuestions } from "@/lib/report";
import { uncovered } from "@/lib/checks";
import { changeIdea, nextCustomer } from "@/lib/store";
import { track } from "@/lib/track";
import { CheckIdea, CheckResult } from "./CheckIdea";
import { Apps, Buzz, Closed, CustomerMoney, FirstPage, MarketNews, Raised, SellerPrices, WebPrices, TrendYears, Worth } from "./LiveParts";
import { MoneyPart } from "./MoneyPart";
import { LifeChart } from "./LifeChart";
import { BuyerAndSwot, Competitors, Demand, FullReport, Kit, NextDays, PriceGuess, Summary } from "./DeepParts";
import { Icon } from "./Icon";
import { Keywords } from "./Keywords";
import { Areas, BuildPlan, Guessed, Income, InvestorView, MarketGuess, Risks, TestBoard } from "./MoreParts";
import { Card, Hunt, NumberBox, openPart, Part, Parts, Sizer } from "./ReportParts";
import { Sellers } from "./Sellers";
import { CrowdDots, PriceDots, Gauge, ScoreGauges, SellerPills, YearBars } from "./ReportVisuals";
import { NextStep } from "./ResearchSteps";

const PARTS = [
  { id: "overview", name: "Summary", icon: "bulb" }, { id: "score", name: "Score", icon: "bars" }, { id: "rivals", name: "Competitors", icon: "people" }, { id: "demand", name: "Demand", icon: "trend" },
  { id: "buyer", name: "Buyer and SWOT", icon: "scale" }, { id: "test", name: "Test", icon: "chat" }, { id: "market", name: "Market", icon: "globe" }, { id: "money", name: "Money", icon: "rupee" },
  { id: "build", name: "Build", icon: "settings" }, { id: "risks", name: "Risks", icon: "warning" }, { id: "next", name: "90 days", icon: "clock" }, { id: "hard", name: "Investor", icon: "question" }, { id: "kit", name: "Full kit", icon: "layers" },
];
const COUNTS = [["talks", "Conversations"], ["spend", "Ad spend"], ["enquiries", "Enquiries"], ["paid", "Paid orders"]] as const;
const COPIES = [["claude", "Copy prompt for Claude"], ["ad", "Copy ad text"], ["whatsapp", "Copy WhatsApp message"], ["questions", "Copy interview questions"]] as const;
const MARKS: Record<string, string> = { Good: "bg-accent text-night", Weak: "bg-cover text-white", "Not known": "bg-tint text-ink" };
const Mark = ({ children }: { children: string }) => <span className={`whitespace-nowrap rounded-full px-3 pb-0.5 pt-1.5 text-base font-semibold ${MARKS[children] ?? "bg-tint"}`}>{children}</span>;

// The six steps, inside the card that says what to do now.
function Steps({ idea }: { idea: Idea }) {
  const steps = stages(idea), now = steps.findIndex(s => !s.done);
  return (
    <ol className="mb-5 grid gap-0.5">
      {steps.map((s, n) => (
        <li key={s.name} aria-current={n === now ? "step" : undefined}>
          <button onClick={() => openPart(s.at)} className={`flex w-full items-center gap-3 rounded-full px-1.5 py-1 text-left leading-tight hover:bg-tint/60 ${n === now ? "bg-butter" : ""}`}>
            <span className={`grid size-6 shrink-0 place-items-center rounded-full text-base font-bold leading-none ${s.done ? "bg-cover text-white" : n === now ? "bg-accent" : "bg-tint"}`}>{s.done ? <Icon name="tick" className="size-3.5" /> : <span className="pt-0.5">{n + 1}</span>}</span>
            <span className={`pt-0.5 ${n === now ? "font-semibold" : ""}`}>{s.name}{s.done && <span className="sr-only">, done</span>}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

// The result on one dark card: the idea, the answer, the score as dots, and exactly what was typed into Facebook and Google.
// A scan uses a few words, not the whole idea.
function Hero({ idea }: { idea: Idea }) {
  const { check, evidence: e, notes } = idea, signal = signalFor(idea), live = check?.kind === "live", about = notes.trim().split(/\n{2,}/)[0];
  const missed = check?.kind === "saved" && check.found ? uncovered(idea.base, check.words) : [];
  const places: [string, boolean][] = [["Facebook ads", Boolean(e)], ["Google Search", Boolean(check?.google)], ["Google Trends", Boolean(check?.trend)]];
  const day = check && new Date(check.at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "long", year: "numeric" });
  return (
    <section aria-label="Result" className="report-dark grid min-w-0 gap-x-8 gap-y-6 rounded-3xl p-6 text-white [--focus:var(--color-accent)] sm:grid-cols-[1fr_auto] lg:col-span-2 lg:p-7">
      <div className="min-w-0">
        <p className="font-medium">Your idea</p>
        <h2 className="text-2xl leading-tight [overflow-wrap:anywhere]">{idea.title}</h2>
        {about && <p className="mt-1 line-clamp-2 max-w-[64ch] text-base leading-snug">{about}</p>}
        <p className="mt-6 font-medium">Is this a good idea?</p>
        <p className="text-4xl font-bold leading-[1.1] text-accent lg:text-5xl">{ANSWERS[signal.word] ?? signal.word}</p>
        <p className="mt-2 max-w-[56ch] text-lg leading-snug">{signal.line}</p>
      </div>
      <div className="flex items-center gap-5 sm:flex-col sm:items-end sm:gap-3">
        <Gauge dark label="Score" score={e?.sellers ? e.score : null} className="w-40 shrink-0 lg:w-56" />
        <p className="leading-none sm:text-right">{e?.sellers ? <><strong className="text-6xl font-bold tabular-nums sm:text-5xl">{e.score}</strong> <span className="text-lg max-sm:mt-1 max-sm:block">of 100</span></> : <span className="text-lg">No score yet</span>}</p>
      </div>
      {check && <div className="border-t border-white/25 pt-4 sm:col-span-2">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-2"><span className="pt-1">{live ? "What we searched" : check.found ? "Closest subject in our saved research" : "What we looked for in our saved research"}</span>
          <strong className="rounded-full bg-accent px-3.5 pb-0.5 pt-1.5 font-bold leading-tight text-night [overflow-wrap:anywhere]">{check.words}</strong>{check.keywords && <span className="pt-1">and {check.keywords.length - 1} more keywords</span>}
          <span className="pt-1">{live ? `In India, ${day}` : day}</span>
          <button className="pt-1 font-semibold underline print:hidden" onClick={() => openPart("score")}>Change the words</button></p>
        {live && <ul className="mt-3 flex flex-wrap gap-2 text-base">{places.map(([name, read]) => <li key={name} className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 pb-0.5 pt-1.5"><Icon name={read ? "tick" : "warning"} className="mb-1 size-4 text-accent" />{name}{!read && ", not read"}</li>)}</ul>}
        {missed.length > 0 && <p className="mt-2 font-semibold text-accent">It doesn&apos;t cover: {missed.join(", ")}.</p>}
      </div>}
    </section>
  );
}

// The four answers, each with a small drawing of the numbers behind it.
function Answers({ idea }: { idea: Idea }) {
  const { evidence: e, check } = idea, change = check?.trend?.yearChange, prices = (e?.examples ?? []).flatMap(x => x.price ?? []);
  const art = [
    e && e.timeline.length > 1 && <SellerPills sellers={e.timeline} />, Boolean(e?.sellers) && e && <CrowdDots sellers={e.sellers} />,
    prices.length > 1 && <PriceDots prices={prices} />, change != null && <YearBars change={change} />,
  ];
  return (
    <dl className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {answers(idea).map(([ask, answer, why], n) => (
        <div key={ask} className={`flex min-w-0 flex-col rounded-3xl p-5 pb-4 lift-sm ${n ? "bg-paper" : "bg-sun"}`}>
          <dt className="font-semibold leading-tight">{ask}</dt>
          <dd className="mt-2 flex flex-1 flex-col"><span className="flex min-h-16 items-end justify-between gap-3"><strong className="text-3xl font-bold leading-none">{answer}</strong>{art[n]}</span><span className="mt-3 block leading-snug">{why}</span></dd>
        </div>))}
    </dl>
  );
}

// The answer first, then what to do now. Everything else is below it, on the same page. The words and numbers come from lib/report.ts.
export function CheckReport({ idea, openMarket }: { idea: Idea; openMarket: () => void }) {
  const { evidence: e } = idea, good = goodSigns(idea), risks = risksWithFixes(idea);
  const parts = e?.sellers ? scoreParts(e) : [];
  const others = [1, 2].map(n => ({ n, x: makeIdea(idea.base, e, idea.angle + n) }));
  const [copied, setCopied] = useState("");
  async function copy(kind: keyof typeof copyTexts) {
    track("copy", kind);
    const text = copyTexts[kind](idea);
    try { await navigator.clipboard.writeText(text); setCopied("Copied. Read it through before you send it."); }
    catch { setCopied(text); }
  }
  return (
    <>
      <div className="grid gap-3 lg:grid-cols-3">
        <Hero idea={idea} />
        <NextStep idea={idea}><Steps idea={idea} /></NextStep>
      </div>
      <Answers idea={idea} />
      <Keywords idea={idea} />

      <FullReport idea={idea} />

      <Parts tool="check" parts={PARTS}>
        <Part id="overview" icon="bulb" title="Summary" text="What speaks for this idea, what could go wrong, and what to test first.">
          <Summary idea={idea} />
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <Card title="Good signs">{good.length ? <ul className="grid gap-2.5">{good.map(x => <li key={x} className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent"><Icon name="tick" className="size-3.5" /></span>{x}</li>)}</ul> : <p className="text-soft">None yet. A check or your first paid order will show here.</p>}</Card>
            <Card title="Watch out for" className="bg-butter!">{risks.length ? <ul className="grid gap-3">{risks.map(r => <li key={r.risk} className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-tint"><Icon name="warning" className="size-3.5" /></span><span><span className="block">{r.risk}</span><span className="text-soft">What to do: {r.fix}</span></span></li>)}</ul> : <p className="text-soft">Check the idea to see its risks.</p>}</Card>
            <Card title="Who pays, and for what" className="bg-lilac! md:max-xl:col-span-2"><p className="font-semibold">{idea.customer || "Customer not decided"}</p><p>{idea.problem || "Write their problem under Edit idea."}</p>
              <p className="mt-4 font-semibold">{priceOf(idea) ? `${rupees(priceOf(idea))}` : "No price yet"}</p><p>{[idea.offer, idea.different].filter(Boolean).map(x => `${x.replace(/[.\s]+$/, "")}.`).join(" ")}</p></Card>
          </div>
          <Guessed more={idea.deep?.more} />
        </Part>

        <Part id="score" icon="bars" title="Why this score" text={`The score adds up ${e?.google ? "four things we count in Facebook ads and the ads we saw on Google" : "four things we count in Facebook ads"}. The weakest is first.`}>
          {parts.length ? <Card><ScoreGauges parts={parts} /><p className="mt-5">The score shows that sellers keep paying to advertise. It doesn&apos;t prove profit.</p></Card> : <Card><p>No score yet. A score needs sellers to count.</p></Card>}
          <Areas idea={idea} />
          <Sellers idea={idea} />
          <div className="grid items-start gap-4 lg:grid-cols-2"><CheckResult idea={idea} /><CheckIdea idea={idea} /></div>
        </Part>

        <Part id="rivals" icon="people" title="Competitors" text="Who sells this now, and where you can be better."><Competitors idea={idea} /><SellerPrices idea={idea} /><WebPrices idea={idea} /><Apps idea={idea} /></Part>

        <Part id="demand" icon="trend" title="Demand" text="What people search for and ask on Google."><Demand idea={idea} /><div className="grid gap-3 md:grid-cols-2"><TrendYears idea={idea} /><FirstPage idea={idea} /><Buzz idea={idea} /></div></Part>

        <Part id="buyer" icon="scale" title="Buyer and SWOT" text="Who buys, and your strong and weak points."><BuyerAndSwot idea={idea} /></Part>

        <Part id="test" icon="chat" title="Test it" text="Real buyers decide, not the score. Goal: 5 paid orders before you build.">
          <div className="grid gap-3 lg:grid-cols-3">
            <Card title="Write down what happens" className="lg:col-span-2"><div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{COUNTS.map(([id, label]) => <NumberBox key={id} label={label} unit={id === "spend" ? "₹" : undefined} value={idea[id]} onChange={n => changeIdea(idea.id, { [id]: n })} />)}</div></Card>
            <div className="report-dark min-w-0 rounded-3xl p-5 text-white"><h3 className="text-xl">Paid orders</h3><p className="mt-1 text-4xl font-bold leading-none tabular-nums text-accent">{idea.paid} <span className="text-lg font-medium text-white">of 5</span></p>
              <span aria-hidden="true" className="mt-4 flex gap-1.5">{[0, 1, 2, 3, 4].map(n => <i key={n} className={`h-3 flex-1 rounded-full ${n < idea.paid ? "bg-accent" : "bg-white/20"}`} />)}</span><p className="mt-3 leading-snug">{verdictFor(idea).text}</p></div>
          </div>
          <TestBoard idea={idea} />
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Ask these questions"><ol className="grid list-decimal gap-1.5 pl-5">{interview(idea).map(x => <li key={x}>{x}</li>)}</ol></Card>
            <Card title="Ready to send"><div className="flex flex-wrap gap-2">{COPIES.map(([kind, label]) => <button key={kind} className="btn" onClick={() => copy(kind)}>{label}</button>)}</div><p aria-live="polite" className="mt-2 whitespace-pre-wrap text-soft">{copied}</p>
              <h3 className="mb-1 mt-5 text-xl">The first version</h3><p>{idea.first || "Do the work by hand for the first five customers."}</p>
              <label className="tick mt-3"><input type="checkbox" checked={Boolean(idea.built)} onChange={x => changeIdea(idea.id, { built: x.target.checked })} /><span>I have built it</span></label></Card>
          </div>
        </Part>

        <Part id="market" icon="globe" title="Market size" text="How many people could buy, and who sells to them now.">
          <MarketGuess idea={idea} />
          <MarketNews idea={idea} />
          <Sizer idea={idea} />
          {e && e.timeline.length > 0 && <Card title="How long sellers have kept their ads running"><LifeChart sellers={e.timeline.slice(0, 6)} /><p className="mt-3 text-base text-soft">The line marks 60 days.</p></Card>}
          <Hunt idea={idea} />
          <button onClick={openMarket} className="btn btn-accent justify-self-start">Open the full market analysis</button>
        </Part>

        <Part id="money" icon="rupee" title="Money" text="AI fills in the first numbers. Change any of them, and every sum follows."><PriceGuess idea={idea} /><Income idea={idea} /><MoneyPart idea={idea} /><CustomerMoney idea={idea} /></Part>

        <Part id="build" icon="settings" title="How to build it" text="What it takes, what to buy, and where to sell it first."><BuildPlan idea={idea} /></Part>

        <Part id="risks" icon="warning" title="Risks" text="What could stop you, and what to do about it."><Risks idea={idea} /><Closed idea={idea} /></Part>

        <Part id="next" icon="clock" title="Your next 90 days" text="Small steps. The goal is 5 paid orders before you build."><NextDays idea={idea} /></Part>

        <Part id="hard" icon="question" title="What an investor would say" text="We mark the six checks with fixed rules, from the numbers in this report.">
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Six checks">{investorChecks(idea).map(c => <li key={c.name} className="flex min-w-0 flex-col items-start rounded-3xl bg-paper p-5 lift"><span className="flex w-full items-center justify-between gap-3"><strong className="text-lg font-semibold">{c.name}</strong><Mark>{c.mark}</Mark></span><span className="mt-2 leading-snug">{c.why}</span></li>)}</ul>
          <InvestorView idea={idea} />
          <div className="grid gap-3 lg:grid-cols-[repeat(auto-fit,minmax(24rem,1fr))]"><Worth idea={idea} /><Raised /></div>
          <Card title="Practise your answers"><ol className="grid list-decimal gap-x-10 gap-y-2 pl-5 md:grid-cols-2">{toughQuestions(idea).map(x => <li key={x}>{x}</li>)}</ol></Card>
          <Card title="Same idea, other customers"><div className="grid gap-3 md:grid-cols-2">{others.map(({ n, x }) => <div key={n} className="rounded-xl p-4 lift-sm"><p className="font-semibold">{x.title}</p><p className="mb-3 text-soft">For {x.customer.toLowerCase() || "another customer"}</p><button className="btn" onClick={() => { if (!idea.edited || confirm("Replace your changes to this idea? Notes and test numbers are kept.")) nextCustomer(idea.id, n); }}>Use this version</button></div>)}</div></Card>
        </Part>

        <Part id="kit" icon="layers" title="Full kit" text="Everything else for this idea, and the pages behind the facts."><Kit idea={idea} /></Part>
      </Parts>
    </>
  );
}
