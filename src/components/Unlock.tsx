"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { askCheck, useChecks } from "@/lib/checks";
import { CONTACT_URL, PLANS } from "@/lib/content";
import type { Idea } from "@/lib/engine";
import { goLogin, useLoggedIn } from "@/lib/login";
import { loadPlan, useBuy, usePlan } from "@/lib/plan";
import { openIdea } from "@/lib/store";
import { track } from "@/lib/track";
import { GoogleButton } from "./GoogleButton";
import { Icon } from "./Icon";

const PLAN = PLANS[0];
// Short words for the points of each plan in lib/content.ts, in the same order. Only what works today.
const GETS = [
  ["The full report for this idea", "Fresh scans of Facebook ads, Google Search and Google Trends, in Chrome on a computer", "Quick checks of our saved research on a phone", "As many ideas as you like in 30 days"],
  ["Everything in the ₹99 plan", "Market size and competitor analysis", "Business planner, brand studio and marketing studio", "Compare ideas, and see what changed since your last scan", "Ready prompts for 4 AI tools, in 21 languages"],
  ["Everything in the ₹499 plan, for 30 days", "We build your idea for you", "What we build, and by when, agreed in writing", "Changes and customisation are free for life", "No monthly development fee. SEO is the only monthly charge, if you want it"],
];
// Every one of these is a part of the report that comes with the first plan. The drawings carry no numbers: nothing here is a result.
// Each drawing builds itself once and then keeps moving slowly (.pv in globals.css). "at" is its turn, in seconds.
const at = (seconds: number) => ({ "--at": `${seconds}s` }) as React.CSSProperties;
const LILAC = "bg-lilac", CREAM = "bg-butter";
const PARTS: [string, string, string, React.ReactNode][] = [
  ["Go or stop", "Is it worth your time?", CREAM, <><rect x="2" y="12" width="104" height="40" rx="20" className="fill-white" /><rect x="6" y="16" width="50" height="32" rx="16" className="pv-knob fill-cover" /><path d="m23 32 6 6 11-12" className="pv-go fill-none stroke-white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><path d="m75 26 12 12m0-12L75 38" className="pv-stop fill-none stroke-cover" strokeWidth="4" strokeLinecap="round" /></>],
  ["Prices sellers ask", "What people charge now", LILAC, <>{[18, 32, 52, 40, 24, 14].map((h, n) => <rect key={n} x={2 + n * 21} y={60 - h} width="15" height={h} rx="5" style={at(n * .08)} className={`pv-up ${n === 2 ? "fill-accent" : "fill-cover"}`} fillOpacity={n === 2 ? 1 : .25 + n * .1} />)}</>],
  ["How long they advertise", "Who keeps paying for ads", LILAC, <>{[118, 84, 100, 46].map((w, n) => <g key={n}><rect x="2" y={5 + n * 15} width="130" height="9" rx="4.5" className="fill-white" /><rect x="2" y={5 + n * 15} width={w} height="9" rx="4.5" style={at(n * .12)} className={`pv-along ${n % 2 ? "fill-accent" : "fill-cover"}`} /></g>)}</>],
  ["Market size", "How many could buy", CREAM, <>{[[32, 30], [40, 21], [48, 12]].map(([y, r], n) => <circle key={r} cx="34" cy={y} r={r} style={at(n * .18)} className={`pv-ring ${["fill-white", "fill-accent", "fill-cover"][n]}`} />)}{[14, 34, 52].map((y, n) => <rect key={y} x="76" y={y - 4} width={[54, 40, 26][n]} height="8" rx="4" style={at(.2 + n * .18)} className={`pv-along ${["fill-white", "fill-accent", "fill-cover"][n]}`} />)}</>],
  ["Risks and what to do", "What could go wrong", CREAM, <>{[0, 1, 2].map(n => <g key={n}><rect x="2" y={3 + n * 21} width="17" height="17" rx="6" className="fill-white" /><g className="pv-check" style={at(n * .7)}><rect x="2" y={3 + n * 21} width="17" height="17" rx="6" className="fill-cover" /><path d={`m6.500 ${12 + n * 21} 3 3 5-6`} className="fill-none stroke-white" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" /></g><rect x="27" y={7.5 + n * 21} width={[92, 68, 82][n]} height="8" rx="4" style={at(n * .12)} className="pv-along fill-white" /></g>)}</>],
  ["Questions for buyers", "Ask before you spend", LILAC, <><g className="pv-say" style={at(0)}><path d="M12 3h72a10 10 0 0 1 10 10v8a10 10 0 0 1-10 10H16L4 38V13A10 10 0 0 1 12 3z" className="fill-white" /><rect x="16" y="13" width="58" height="8" rx="4" className="fill-cover" fillOpacity=".3" /></g><g className="pv-say" style={at(.9)}><path d="M58 34h62a10 10 0 0 1 10 10v18l-12-6H58a10 10 0 0 1-10-10v-2a10 10 0 0 1 10-10z" className="fill-cover" /><rect x="62" y="41" width="46" height="8" rx="4" className="fill-accent" /></g></>],
  ["PDF report", "Share it with a partner", LILAC, <><rect x="28" y="8" width="44" height="54" rx="7" className="pv-page fill-cover" fillOpacity=".25" /><path d="M11 2h27l14 14v39a7 7 0 0 1-7 7H11a7 7 0 0 1-7-7V9a7 7 0 0 1 7-7z" className="fill-white" /><path d="M38 2l14 14H43a5 5 0 0 1-5-5z" className="fill-accent" />{[26, 36, 46].map((y, n) => <rect key={y} x="12" y={y} width={[32, 26, 18][n]} height="6" rx="3" style={at(.3 + n * .2)} className="pv-along fill-cover" fillOpacity={n ? .3 : 1} />)}</>],
];

// What a person without a plan sees: a real part of the result, and then one step at a time.
// First signing in, and only on the next screen paying. The score shows a question mark because the server didn't send it.
export function Unlock({ idea }: { idea: Idea }) {
  const login = useLoggedIn(), router = useRouter(), { phone } = useChecks(), { check, evidence } = idea;
  const sellers = evidence?.sellers || check?.seen || 0, words = check?.found ? check.words : "", checked = Boolean(check || evidence);
  useEffect(() => { track("unlock", login ? "pay" : "sign in"); }, [login]);
  // The popup opens over this page. Closing it leaves the same choice at the side.
  useEffect(() => { if (login === false && checked) goLogin(idea.id); }, [login, checked, idea.id]);
  if (login === null) return null;
  const other = <button className="btn" onClick={() => { openIdea(null); router.push("/app/ideas"); }}>Try another idea</button>;
  if (!checked) return (
    <section className="board rounded-2xl p-7"><h2 className="text-4xl">{idea.title}</h2><p className="mb-5 mt-2 text-lg">This idea hasn&apos;t been checked yet. See what we find first.</p><div className="flex flex-wrap gap-3"><button className="btn btn-main btn-lg" onClick={() => askCheck(idea.id)}>Check this idea</button>{other}</div></section>
  );
  return (
    <div className="grid gap-3 lg:min-h-[calc(100dvh-7.9rem)] lg:grid-cols-[1.6fr_1fr]">
      <section className="board flex flex-col rounded-2xl p-5 md:p-6" aria-label="A part of your result">
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <h2 className="text-4xl xl:text-5xl">{sellers ? `We found ${sellers} ${sellers === 1 ? "seller" : "sellers"}` : "This idea needs a fresh scan"}</h2>
          {other}
        </div>
        <p className="mt-2 text-lg leading-snug max-xl:mt-4">{sellers ? <>They advertise {words ? <>&quot;{words}&quot;, the closest subject we have</> : "something like this"}. The rest of your result is ready too.</>
          : phone ? "It isn't in our saved research yet. The score and prices need a scan in Chrome on a computer. A phone can't do that." : "It isn't in our saved research yet. Scan today's ads in Chrome on a computer, and your report shows all of this."}</p>
        <ul className="mt-4 grid flex-1 grid-cols-2 gap-2.5 sm:grid-cols-3 big:gap-3.5">
          <li className="pv pv-score relative flex flex-col justify-between gap-3 overflow-hidden rounded-2xl bg-[linear-gradient(155deg,var(--deep-a),var(--deep-c))] p-4 text-white max-sm:col-span-2 sm:row-span-2 big:p-6">
            <div className="grid flex-1 place-items-center">
              <svg viewBox="0 0 200 124" aria-hidden="true" className="w-full max-w-56 max-sm:max-w-40 big:max-w-80">
                <path d="M20 108a80 80 0 0 1 160 0" fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth="20" strokeLinecap="round" />
                <path d="M20 108a80 80 0 0 1 160 0" pathLength="100" fill="none" className="score-arc stroke-accent" strokeWidth="20" strokeLinecap="round" strokeDasharray="100" />
                <text x="100" y="108" textAnchor="middle" fill="#fff" fontSize="66" fontWeight="700" className="pv-ask">?</text>
              </svg>
            </div>
            <div><h3 className="text-2xl leading-tight big:text-3xl">Score out of 100</h3><p className="mt-1 leading-snug big:text-lg">How strong your idea is, and why it got that score.</p></div>
          </li>
          {PARTS.map(([name, text, colour, drawing], n) => (
            <li key={name} style={{ "--turn": `${(n + 1) * .07}s` } as React.CSSProperties} className={`pv flex flex-col gap-2 rounded-2xl p-3 big:p-5 ${colour} ${n === 6 ? "max-sm:col-span-2 max-sm:flex-row max-sm:items-center max-sm:[&>svg]:w-28 max-sm:[&>svg]:basis-28" : ""}`}>
              <svg viewBox="0 0 134 64" preserveAspectRatio="xMinYMid meet" aria-hidden="true" className="min-h-12 w-full shrink-0 overflow-visible grow basis-12 max-sm:grow-0 big:basis-24">{drawing}</svg>
              <div><h3 className="font-semibold leading-tight tracking-normal [font-stretch:100%] big:text-xl">{name}</h3><p className="mt-0.5 text-base leading-snug max-sm:hidden big:text-lg">{text}</p></div>
            </li>))}
        </ul>
      </section>
      {login ? <Pay found={sellers > 0} phone={phone} /> : <SignIn id={idea.id} found={sellers > 0} />}
    </div>
  );
}

function SignIn({ id, found }: { id: string; found: boolean }) {
  return (
    <section className="flex flex-col justify-center rounded-2xl bg-sun p-6 lift md:p-8" aria-label="Sign in">
      <h2 className="text-4xl">{found ? "Sign in to see the rest" : "Sign in to go on"}</h2>
      <p className="mt-2 text-lg">We keep this idea in your account, so you can open it on any device.</p>
      <GoogleButton ideaId={id} className="btn-lg mt-6 w-full" />
      <button className="mt-3 py-2 font-semibold underline" onClick={() => goLogin(id)}>Use email</button>
      <p className="mt-4 border-t-2 border-night/20 pt-4">Signing in is free. The full result comes with a plan, from {PLAN.price}.</p>
    </section>
  );
}

function Pay({ found, phone }: { found: boolean; phone: boolean }) {
  const { data } = usePlan(), { busy, message, pay } = useBuy();
  const [pick, setPick] = useState(0), plan = PLANS[pick], built = pick === 2, router = useRouter();
  const onSale = !data || data.buy.includes(plan.name); // the server decides, and refuses the rest
  const next = ["Pay once. Your plan starts straight away.", found ? "Your full report opens on this page." : phone ? "Open this idea in Chrome on a computer." : "Add our Chrome extension and start the scan.", found ? "Save it as a PDF, or check another idea." : "Read your report and save it as a PDF."];
  const steps = built ? ["Pay once, then tell us your idea on WhatsApp.", "We agree in writing what we build and when.", "We build it. You get it online."] : next;
  return (
    <section className="board flex flex-col rounded-2xl p-4 big:p-6" aria-label="Open the full result">
      <h2 className="text-3xl">Choose your plan</h2>
      <div role="radiogroup" aria-label="Plans" className="mt-3 grid grid-cols-3 gap-2">{PLANS.map((p, n) => (
        <label key={p.name} className={`flex cursor-pointer flex-col rounded-xl px-2.5 pb-2 pt-3 transition-[background-color,transform,box-shadow] duration-300 has-focus-visible:outline-3 has-focus-visible:outline-cover big:p-4 ${n === pick ? "bg-sun shadow-[0_10px_20px_-10px_rgb(180_120_0/.7)]" : "bg-lilac hover:-translate-y-0.5"}`}>
          <input type="radio" name="plan" className="sr-only" checked={n === pick} disabled={Boolean(busy)} onChange={() => setPick(n)} />
          <strong className="text-3xl font-bold leading-none text-brand [font-stretch:76%] big:text-5xl">{p.price}</strong>
          <span className="mt-1 text-base font-semibold leading-tight big:text-lg">{p.name}</span>
          <span className="mt-0.5 text-sm leading-tight big:text-base">{n < 2 ? "30 days" : "One price"}</span>
        </label>))}</div>
      <ul key={pick} className="pick-in my-3 grid flex-1 content-evenly gap-2 big:text-lg">{GETS[pick].map(x => <li key={x} className="flex gap-3 leading-snug"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-night"><Icon name="tick" className="size-3.5" /></span><span className="pt-0.5">{x}</span></li>)}</ul>
      <div className="mb-4 hidden rounded-xl bg-lilac p-5 big:block">
        <h3 className="text-2xl">What happens next</h3>
        <ol className="mt-3 grid gap-3 text-lg">{steps.map((x, n) => <li key={x} className="flex items-center gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-cover pt-1 font-bold leading-none text-white">{n + 1}</span><span className="pt-1 leading-snug">{x}</span></li>)}</ol>
      </div>
      {!onSale ? (built ? <Link href={CONTACT_URL} className="btn btn-main btn-lg w-full">Tell us your idea</Link> : <p className="rounded-full bg-lilac px-4 pb-2.5 pt-3.5 text-center font-semibold">Not on sale yet</p>)
        : <button className="btn btn-main btn-lg w-full" disabled={Boolean(busy)} onClick={() => void pay(plan.name, built ? () => router.push(CONTACT_URL) : undefined)}>{busy ? "Opening Razorpay…" : `Pay ${plan.price}${built ? "" : found ? " and see it" : phone ? "" : " and scan it"}`}</button>}
      <p role="status" className={message ? "mt-3 font-semibold [overflow-wrap:anywhere]" : ""}>{message}</p>
      {onSale && <><ul aria-label="Ways to pay" className="mt-3 grid grid-cols-3 gap-2 text-center text-base font-semibold">{["UPI", "Card", "Net banking"].map(x => <li key={x} className="whitespace-nowrap rounded-full bg-lilac px-1 pb-0.5 pt-1.5">{x}</li>)}</ul>
        {data?.test && <p className="mt-2.5 text-center text-base leading-snug"><strong>Test payment.</strong> No real money. Use a test card.</p>}</>}
      <p className="mt-2.5 flex gap-2.5 text-base leading-snug"><Icon name="shield" className="size-6 shrink-0 text-brand" />{built ? <span>You can get <Link href="/refund-policy" target="_blank" className="underline">all your money back</Link> until we start building. Want to talk first? <Link href={CONTACT_URL} className="underline">Write to us</Link>.</span> : <span>Not useful? Ask within 7 days and get <Link href="/refund-policy" target="_blank" className="underline">all your money back</Link>. It never renews by itself.</span>}</p>
    </section>
  );
}

// For pages that aren't about one idea.
export function PlanGate({ children }: { children: React.ReactNode }) {
  const { data, failed } = usePlan();
  if (!data) return failed ? <PlanLost /> : null;
  if (!data.locked) return children;
  return <section className="board rounded-2xl p-6 md:p-8"><h2 className="text-3xl">This comes with a plan</h2><p className="mb-5 mt-2 text-lg">Plans start at {PLAN.price} for 30 days. You pay once, and it never renews by itself.</p><Link href="/app/billing" className="btn btn-main btn-lg">See the plans</Link></section>;
}
export const PlanLost = () => <section className="board rounded-2xl p-6 md:p-8"><h2 className="text-3xl">We couldn&apos;t look up your plan</h2><p className="mb-5 mt-2 text-lg">Look at your internet connection and try again. Your ideas are safe.</p><button className="btn btn-main" onClick={() => void loadPlan()}>Try again</button></section>;
