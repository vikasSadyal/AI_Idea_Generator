import Link from "next/link";
import { Duo } from "@/components/Duo";
import { EXAMPLES, FAQ, GUIDES, PLANS, POSTS } from "@/lib/content";
import { CALCULATORS } from "@/lib/calculators";
import { FAILS, GLOSSARY, TEMPLATES } from "@/lib/library";
import { BoxArt } from "./BoxArt";
import { Icon } from "./Icon";
import { IdeaInput } from "./IdeaInput";
import { Google } from "./GoogleButton";
import { Facebook, Mind, type MINDS, Trends } from "./Logo";
import { PopularIdeas } from "./PopularIdeas";
import { ADS, SELLERS_READ } from "./ScoreSpread";

// Real ad ages from one search ("wedding invitation video", India, 23 Dec 2026), shortest first. Names removed.
const DAYS = [42, 61, 74, 90, 108, 134, 219, 281];
const SHADOW = "shadow-[0_4px_22px_-8px_rgb(var(--shade)_/_.2)]";

// A section's title with its text under it, in the middle of the page. "tag" is a small white label above.
export const Top = ({ title, tag, dark, children }: { title: string; tag?: string; dark?: boolean; children?: React.ReactNode }) => (
  <div className="mx-auto max-w-4xl text-center">
    {tag && <p className={`mx-auto mb-4 w-fit rounded-full bg-paper px-4 pb-1 pt-2 font-medium leading-tight ${SHADOW}`}>{tag}</p>}
    <h2 className="text-4xl md:text-6xl"><Duo>{title}</Duo></h2>
    {children && <p className={`mx-auto mt-4 max-w-[62ch] text-balance text-lg md:text-xl ${dark ? "text-white" : "text-soft"}`}>{children}</p>}
  </div>
);
const Tick = () => <Icon name="tick" className="mt-0.5 size-5 text-accent" />;

// ---------- Under the hero: what we read, who we work with, and quick links ----------
const Laurel = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 40 80" aria-hidden="true" className={`h-16 shrink-0 md:h-20 ${flip ? "-scale-x-100" : ""}`} fill="currentColor">
    <path d="M30 4C8 20 6 56 32 77" fill="none" stroke="currentColor" strokeWidth="1.6" />
    {([[24, 10, -20], [16, 21, -5], [11.500, 34, 8], [12, 47, 24], [17, 60, 42], [27, 71, 62]] as const).map(([x, y, r]) => <g key={y} transform={`translate(${x} ${y}) rotate(${r})`}><path d="M0 0c-9-2-11-8-9-13 6 2 10 7 9 13z" /><path d="M1 1c8-4 9-10 6-14-5 3-8 8-6 14z" /></g>)}
  </svg>
);
const WITH = [["Facebook ads", <Facebook key="f" className="size-6" />], ["Google Search", <Google key="g" />], ["Google Trends", <Trends key="t" className="size-6" />], ...(["ChatGPT", "Claude", "Gemini", "Perplexity"] as const).map(n => [n, <Mind key={n} name={n.toLowerCase() as keyof typeof MINDS} className="size-6" />] as const)] as const;
const QUICK = [...EXAMPLES.map(e => [e.short, `/examples#${e.id}`]), ["Break-even", "/calculators/break-even"], ["Market size", "/calculators/market-size"], ["Business plan", "/templates/business-plan"]];
export function Proof() {
  const all = [
    ["Ideas from real ads", EXAMPLES.map(e => [e.title, `/examples#${e.id}`])], ["Calculators", CALCULATORS.map(c => [c.name, `/calculators/${c.slug}`])],
    ["Templates", TEMPLATES.map(t => [t.name, `/templates/${t.slug}`])], ["Guides", GUIDES.map(g => [g.title, `/guides/${g.slug}`])],
  ] as [string, string[][]][];
  const stats = [["calculator", String(CALCULATORS.length + TEMPLATES.length), "Free calculators and templates"], ["layers", "6", "Steps from idea to launch"], ["book", String(GUIDES.length + POSTS.length), "Free guides and articles"], ["wallet", "₹99", "Paid once, for 30 days"]];
  return (
    <section aria-label="What we read and what you get" className="full pb-10">
      <div className="border-t border-line pt-9">
        <p className="flex items-center justify-center gap-3 text-center text-lg leading-snug md:text-xl"><Laurel /><span><strong className="font-semibold">{ADS.toLocaleString("en-IN")} real ads read</strong><br />from {SELLERS_READ.toLocaleString("en-IN")} sellers in India</span><Laurel flip /></p>
        <ul aria-label="Places we read, and AI apps our prompts are made for" className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-center gap-x-7 gap-y-4 xl:justify-between">{WITH.map(([name, mark]) => <li key={name} className="flex items-center gap-2 text-lg font-semibold tracking-tight"><span className="brightness-50 grayscale [&>svg]:mb-0 [&>svg]:size-6">{mark}</span><span className="pt-1">{name}</span></li>)}</ul>
        <ul className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">{stats.map(([icon, big, text]) => <li key={text} className={`flex items-center gap-5 rounded-[20px] bg-paper px-4 py-4 max-sm:flex-col max-sm:items-start max-sm:gap-2 sm:px-7 ${SHADOW}`}><Icon name={icon} className="size-7" /><span className="leading-tight"><strong className="block font-mono text-2xl font-normal">{big}</strong>{text}</span></li>)}</ul>
        <ul className="mt-4 flex flex-wrap justify-center gap-3">{QUICK.map(([name, href]) => <li key={name}><Link href={href} className={`block rounded-xl bg-paper px-4 pb-2 pt-3 font-mono text-[15px] leading-tight hover:bg-accent ${SHADOW}`}>{name}</Link></li>)}</ul>
        <details className={`mt-4 rounded-2xl bg-paper ${SHADOW}`}>
          <summary className="cursor-pointer px-5 pb-2.5 pt-3.5 font-medium">Browse all free tools and ideas</summary>
          <div className="px-5 pb-5"><div className="mt-2 max-md:hidden"><PopularIdeas /></div><div className="mt-4 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">{all.map(([title, links]) => <div key={title}><h2 className="text-lg font-semibold">{title}</h2><ul className="mt-1">{links.map(([name, href]) => <li key={href}><Link href={href} className="block py-1 leading-snug hover:underline">{name}</Link></li>)}</ul></div>)}</div></div>
        </details>
      </div>
    </section>
  );
}

// ---------- Two lines with words that change ----------
const Words = ({ words }: { words: readonly React.ReactNode[] }) => <span className="turns w-full justify-items-center">{words.map((x, n) => <span key={n} aria-hidden={n > 0} className="flex items-center gap-3 whitespace-nowrap" style={{ "--n": n } as React.CSSProperties}>{x}</span>)}</span>;
export const StopGuessing = () => (
  <div className="night sky rounded-[32px] px-5 py-14 text-center md:py-20">
    <h2 className="mx-auto grid max-w-5xl items-center gap-x-6 gap-y-4 text-4xl md:text-6xl lg:grid-cols-[1fr_minmax(0,25rem)_1fr]">
      <span className="lg:text-right">Stop</span>
      <span className="border-b border-white/50 pb-1 font-mono text-xl font-normal tracking-normal md:text-3xl"><Words words={["this feels right…", "my friend likes it…", "it went viral…"]} /></span>
      <span className="lg:text-left">guessing.</span>
      <span className="max-lg:mt-4 lg:text-right">Start</span>
      <span className="mx-auto flex w-full max-w-md items-center rounded-full bg-[linear-gradient(#4b4849,#1b191a_45%)] px-6 pb-3 pt-4 font-mono text-3xl font-normal tracking-normal shadow-[inset_0_0_0_1px_rgb(255_255_255/.25),0_20px_34px_-14px_black] md:text-4xl"><Words words={[["megaphone", "reading"], ["bars", "counting"], ["shield", "trusting"]].map(([icon, word]) => <span key={word} className="flex items-center gap-4"><Icon name={icon} className="mb-1 size-9 text-accent" />{word}</span>)} /></span>
      <span className="lg:text-left">real ads.</span>
    </h2>
    <p className="mt-9 text-lg">Your friends will be kind about your idea. Ads that sellers keep paying for won&apos;t be.</p>
    <p className="mt-7"><Link href="/app/ideas" className="btn btn-main btn-lg">Check my idea</Link></p>
  </div>
);

// ---------- Six cards: what is inside ----------
const Frame = ({ icon, gold }: { icon: string; gold?: boolean }) => <span className={`grid size-32 place-items-center rounded-[34px] p-1.5 ${gold ? "bg-[linear-gradient(#ffe071,#b98500)] shadow-[0_0_70px_rgb(253_195_2/.4)]" : "bg-[linear-gradient(#e6e6e6,#7d7a7b)] shadow-[0_0_60px_rgb(255_255_255/.14)]"}`}><span className="grid size-full place-items-center rounded-[28px] bg-[linear-gradient(#2b292a,#121011)] text-accent"><Icon name={icon} className="size-14" /></span></span>;
const Grid = ({ children }: { children: React.ReactNode }) => <span className="relative grid size-full place-items-center overflow-hidden border-b border-line bg-[linear-gradient(90deg,transparent_12%,var(--color-line)_12%_calc(12%+1px),transparent_calc(12%+1px)_88%,var(--color-line)_88%_calc(88%+1px),transparent_calc(88%+1px)),linear-gradient(transparent_70%,var(--color-line)_70%_calc(70%+1px),transparent_calc(70%+1px))]">{children}</span>;
const Page = ({ className, bold }: { className: string; bold?: boolean }) => <svg viewBox="0 0 90 112" className={`absolute drop-shadow-lg ${className}`}><path d="M12 0h48l30 28v72a12 12 0 0 1-12 12H12a12 12 0 0 1-12-12V12A12 12 0 0 1 12 0z" fill={bold ? "#fdc302" : "#f1f1f1"} /><path d="M16 26h22M16 50h58M16 66h58M16 82h36" stroke={bold ? "#242223" : "#cfcfcf"} strokeWidth="7" strokeLinecap="round" /></svg>;
const INSIDE = [
  { name: "Validation", dark: true, text: "A score out of 100 counted from real ads, what to watch out for, and a clear build it or drop it answer.", href: "/method", art: <Frame gold icon="shield" /> },
  { name: "Business plan", text: "Your customer, offer, price, costs and first 90 days, written in plain words.", href: "/templates/business-plan", art: <Grid><span className="absolute inset-x-[16%] bottom-0 top-[38%] rounded-t-2xl border-8 border-b-0 border-[#f1f1f1] bg-paper" /><Page className="left-[56%] top-[42%] w-14 rotate-12" /><Page className="left-[46%] top-[30%] w-16 rotate-6" /><Page bold className="left-[26%] top-[17%] w-24 -rotate-12" /></Grid> },
  { name: "Ready prompts", dark: true, text: "Your idea and its evidence, packed into prompts for four AI apps, in 21 languages.", href: "/pricing#find", art: <span className="relative h-44 w-72"><svg viewBox="0 0 288 176" className="absolute inset-0" fill="none" stroke="#8a8687"><path d="M144 62C144 100 36 88 36 124M144 62c0 38-36 30-36 62M144 62c0 38 36 30 36 62M144 62c0 38 108 26 108 62" /></svg><span className="absolute left-1/2 top-0 grid size-16 -translate-x-1/2 place-items-center rounded-2xl bg-accent text-night shadow-[0_0_50px_rgb(253_195_2/.5)]"><Icon name="bulb" className="size-9" /></span>{(["chatgpt", "claude", "gemini", "perplexity"] as const).map((m, n) => <span key={m} className="absolute top-30 grid size-12 place-items-center rounded-xl bg-white/10 text-white ring-1 ring-white/15" style={{ left: 12 + n * 72 }}><Mind name={m} className={`size-6 ${m === "perplexity" ? "brightness-200" : ""}`} /></span>)}</span> },
  { name: "Market analysis", dark: true, text: "Who already sells it, what they charge, and which customers to start with.", href: "/calculators/market-size", art: <Frame icon="pie" /> },
  { name: "Name, logo and colours", text: "Name ideas, one line that explains you, a simple logo and a set of colours.", href: "/app/ideas", art: <Grid>{[["heart", "left-[4%] top-[14%]"], ["palette", "right-[4%] top-[14%]"], ["spark", "left-[4%] bottom-[8%]"], ["chat", "right-[4%] bottom-[8%]"]].map(([icon, at]) => <Icon key={icon} name={icon} className={`absolute size-10 text-[#d5d5d5] ${at}`} />)}<span className="flex -space-x-4">{["#fdc302", "#242223", "#7fb8a4"].map((c, n) => <i key={c} className="grid size-20 place-items-center rounded-full border-4 border-paper shadow-lg" style={{ background: c, zIndex: n === 1 ? 2 : 1 }}>{n === 1 && <Icon name="bulb" className="size-9 text-accent" />}</i>)}</span></Grid> },
  { name: "Marketing", text: "Ads, posts and WhatsApp messages, ready to edit and send.", href: "/app/ideas", art: <Grid><span className={`w-56 rounded-2xl bg-paper p-4 ring-1 ring-line ${SHADOW}`}><span className="flex items-center justify-between"><span className="grid size-12 place-items-center rounded-xl bg-accent text-night"><Icon name="megaphone" className="size-7" /></span><span className="grid size-9 place-items-center rounded-lg bg-cover text-white"><Icon name="chat" /></span></span>{[100, 82, 48].map(x => <i key={x} className="mt-3 block h-2.5 rounded-full bg-tint" style={{ width: `${x}%` }} />)}</span></Grid> },
];
export const Inside = () => (
  <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{INSIDE.map((c, n) => (
    <li key={c.name}>
      <Link href={c.href} className={`flex h-full flex-col overflow-hidden rounded-[24px] transition-transform hover:-translate-y-1 motion-reduce:transition-none ${c.dark ? "night" : `bg-paper ${SHADOW}`} ${n === 0 ? "ring-2 ring-bright" : ""}`}>
        <span aria-hidden="true" className={`grid h-60 place-items-center ${n === 0 ? "bento" : n === 2 ? "sky relative isolate" : ""}`}>{c.art}</span>
        <span className="block px-6 pb-7 pt-5 text-lg leading-snug"><strong className="mb-2 flex items-center gap-2.5 text-xl font-bold">{n === 0 && <Icon name="spark" className="mb-1 size-6 text-accent" />}{c.name}</strong>{c.text}</span>
      </Link>
    </li>
  ))}</ul>
);

// ---------- The three plans: one big dark box and two smaller ones ----------
const Points = ({ points, two }: { points: readonly string[]; two?: boolean }) => <ul className={`mt-5 grid gap-x-8 gap-y-3 ${two ? "sm:grid-cols-2" : ""}`}>{points.map(p => <li key={p} className="flex gap-3 leading-snug"><Tick /><span className="pt-0.5">{p}</span></li>)}</ul>;
// Each point fits on one line here. The full wording is in PLANS and on the pricing page.
const SHORT = {
  check: ["Score out of 100", "Go or stop signal, with risks", "One-click scan on a computer", "Quick check on a phone", "PDF report to share", "Private, saved in your account"],
  find: ["Everything in the ₹99 plan", "Market size and competitors", "Business and money plan", "Name, logo and colours", "Ads, emails and social posts", "Compare your ideas", "Changes since last scan", "Prompts in 21 languages"],
  build: ["Everything in the ₹499 plan", "We build your idea for you", "Scope and dates in writing", "Free changes for life", "No monthly development fee", "SEO only if you want it, monthly"],
};
export function Plans() {
  const [check, find, build] = PLANS;
  return (
    <div className="grid gap-6">
      <div className="night grid items-center gap-8 rounded-[28px] p-7 md:p-12 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <p className="text-lg font-semibold text-accent">{find.name}, {find.price}</p>
          <h2 className="mt-2 text-4xl md:text-5xl"><Duo>All of it, with one payment</Duo></h2>
          <p className="mt-3 text-lg">Pay once for 30 days. It never renews by itself.</p>
          <Points two points={SHORT.find} />
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3"><Link href="/pricing#find" className="btn btn-main btn-lg">See this plan</Link><Link href="/pricing#compare" className="underline underline-offset-4">Compare with other tools</Link></div>
        </div>
        <BoxArt />
      </div>
      {([[check, "check", "For one idea", "search", "See this plan"], [build, "build", "Done for you", "layers", "See this plan"]] as const).map(([plan, id, tag, icon, button]) => (
        <div key={id} className="night grid overflow-hidden rounded-[28px] md:grid-cols-[260px_1fr] lg:grid-cols-[320px_1fr]">
          <div aria-hidden="true" className="bento grid min-h-52 place-items-center bg-black/25"><span className="gloss grid size-28 -rotate-6 place-items-center rounded-[30px] text-accent shadow-[0_0_60px_rgb(255_216_58/.35)]"><Icon name={icon} className="size-14" /></span></div>
          <div className="p-7 md:p-9">
            <p className="flex flex-wrap gap-2 text-base"><span className="rounded-full bg-black px-3.5 pb-0.5 pt-1.5 font-semibold">{plan.price}</span><span className="rounded-full px-3.5 pb-0.5 pt-1.5 ring-1 ring-white/25">{tag}</span></p>
            <h3 className="mt-3 text-3xl">{plan.name}</h3><p className="mt-1 text-lg">{plan.text}</p>
            <Points two points={SHORT[id]} />
            <Link href={`/pricing#${id}`} className="btn btn-main btn-lg mt-7">{button}</Link>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- AI logos joined to a title, with a graph under it ----------
const Side = ({ names, flip }: { names: readonly (keyof typeof MINDS)[]; flip?: boolean }) => (
  <div aria-hidden="true" className={`relative hidden h-56 lg:block ${flip ? "-scale-x-100" : ""}`}>
    <svg viewBox="0 0 300 224" preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none" stroke="var(--color-bright)" strokeWidth="1.5"><path d="M50 44h70q20 0 30 20l12 26q8 18 28 18h110M130 176h30q14 0 20-16l6-18q6-18 24-18h90" /></svg>
    {names.map((name, n) => <span key={name} className={`absolute grid size-16 place-items-center rounded-[18px] bg-paper shadow-[0_0_0_1px_var(--color-line),0_4px_0_1px_var(--color-line),0_16px_22px_-10px_rgb(var(--shade)_/_.35)] ${n ? "left-[30%] top-36" : "left-[4%] top-3"} ${flip ? "-scale-x-100" : ""}`}><Mind name={name} className="size-8" /></span>)}
  </div>
);
const X = (d: number) => 20 + d / 281 * 960, Y = (n: number) => 290 - n * 32;
export function MindsChart() {
  const points = [[0, 8], ...DAYS.map((d, n) => [d, 8 - n])], line = points.map(([d, n]) => `${X(d).toFixed(1)} ${Y(n)}`).join("L");
  return (
    <>
      <div className="grid items-center lg:grid-cols-[1fr_minmax(0,36rem)_1fr]">
        <Side names={["claude", "chatgpt"]} />
        <div className="px-6 text-center">
          <p aria-hidden="true" className="mb-4 flex justify-center gap-3 lg:hidden">{(["claude", "chatgpt", "gemini", "perplexity"] as const).map(n => <Mind key={n} name={n} className="size-8" />)}</p>
          <h2 className="text-4xl md:text-6xl"><Duo>AI explains it, ads prove it</Duo></h2>
          <p className="mt-4 text-lg text-soft md:text-xl">The score is counted from real ads, so AI can&apos;t make it up. AI then reads the numbers and tells you what they mean. <Link href="/method" className="font-semibold text-ink underline">How the score is counted</Link></p>
        </div>
        <Side flip names={["gemini", "perplexity"]} />
      </div>
      <figure className="mx-auto mt-10 max-w-5xl">
        <h3 className="mb-3 text-center text-xl">Sellers still paying for ads, by day</h3>
        <svg viewBox="0 0 1000 300" role="img" aria-label={`Of 8 sellers of wedding invitation videos, ${DAYS.map((d, n) => `${8 - n} still paid on day ${d}`).join(", ")}.`} className="w-full overflow-visible">
          <defs><linearGradient id="under" x2="0" y2="1"><stop stopColor="#fdc302" stopOpacity=".38" /><stop offset="1" stopColor="#fdc302" stopOpacity=".02" /></linearGradient></defs>
          {[0, 2, 4, 6, 8].map(n => <g key={n}><path d={`M20 ${Y(n)}H980`} stroke="var(--color-line)" /><text x="8" y={Y(n) + 5} fontSize="16" textAnchor="end" fill="var(--color-soft)">{n}</text></g>)}
          <path d={`M${line}L980 290L20 290Z`} fill="url(#under)" /><path d={`M${line}`} fill="none" stroke="#fdc302" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
          {points.slice(1).map(([d, n]) => <g key={d}><circle cx={X(d)} cy={Y(n)} r="7" fill="#fdc302" stroke="white" strokeWidth="3" /><circle cx={X(d)} cy={Y(n)} r="20" fill="transparent"><title>{`Day ${d}: ${n} of 8 still paying`}</title></circle></g>)}
        </svg>
        <div aria-hidden="true" className="mt-2 flex justify-between text-base text-soft"><span>Day 1</span><span>Day 140</span><span>Day 281</span></div>
        <figcaption className="mt-3 text-center text-base text-soft">Eight sellers from one search, &ldquo;wedding invitation video&rdquo;. Facebook ads in India, 23 December 2026.</figcaption>
      </figure>
    </>
  );
}

// ---------- What people think, and what is true ----------
const PAIRS = [
  ["A long-running ad proves profit", "It shows that someone keeps paying. You still have to check the money."],
  ["AI guesses if my idea is good", "Fixed rules count the score from real ads. AI only explains it."],
  ["Google Trends shows how many people search", "It shows whether interest is rising or falling, not the number of people."],
  ["A good score means I should build it now", "Get five paid orders first. No orders, no building."],
];
export const Pairs = () => <ul className="mx-auto mt-10 grid max-w-6xl gap-4 md:grid-cols-2">{PAIRS.map(([no, yes]) => <li key={no} className={`grid content-start gap-3 rounded-[22px] bg-paper p-6 text-lg leading-snug ${SHADOW}`}><p className="flex gap-3"><svg viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="#d93025" strokeWidth="2" strokeLinecap="round" role="img" aria-label="Not true:"><path d="m6 6 12 12M18 6 6 18" /></svg><span className="pt-0.5">{no}</span></p><p className="flex gap-3 font-semibold"><svg viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="#188038" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="True:"><path d="m5 12.500 4.500 4.500L19 7.500" /></svg><span className="pt-0.5">{yes}</span></p></li>)}</ul>;

// ---------- Six real ideas, as white cards ----------
export const IdeaCards = () => (
  <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{EXAMPLES.map(e => (
    <li key={e.id}><Link href={`/examples#${e.id}`} className="raised raised-link flex h-full flex-col p-6">
      <span className="flex items-center gap-3"><span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent pt-1 text-xl font-bold">{e.score}</span><span className="pt-1 leading-tight"><strong className="block font-semibold">{e.short}</strong><span className="text-base text-soft">{e.sellers} sellers, from ₹{e.price}</span></span></span>
      <strong className="mt-4 text-xl font-bold leading-snug">{e.title}</strong><span className="mt-1.5 text-soft">{e.offer}</span>
    </Link></li>
  ))}</ul>
);

export function LearnCards() {
  const cards = [
    ["warning", "Why ideas fail", `${FAILS.length} common reasons, and what to do about each one.`, "/why-ideas-fail"],
    ["bulb", "Idea examples", `${EXAMPLES.length} ideas from real ads, with their scores.`, "/examples"],
    ["file", "Templates", `${TEMPLATES.length} documents you fill in and download.`, "/tools"],
    ["book", "Guides", `${GUIDES.length} short guides to testing an idea.`, "/guides"],
    ["bars", "Research notes", `${POSTS.length} articles on what the ads showed us.`, "/blog"],
    ["question", "Glossary", `${GLOSSARY.length} business words in plain English.`, "/glossary"],
  ];
  return <ul className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards.map(([icon, name, text, href], n) => <li key={name}><Link href={href} className={`group flex h-full items-center gap-5 rounded-[22px] p-5 transition-transform hover:-translate-y-1 motion-reduce:transition-none ${n === 0 || n === 5 ? "night" : `bg-paper ${SHADOW}`}`}><span className="gloss grid size-16 shrink-0 place-items-center rounded-2xl text-accent transition-transform group-hover:scale-105 motion-reduce:transition-none"><Icon name={icon} className="size-8" /></span><span className="pt-1 text-lg leading-snug"><strong className="block text-xl font-bold">{name}</strong>{text}</span></Link></li>)}</ul>;
}

// ---------- A dark box: a picture on the left, the idea box on the right ----------
export const IdeaPanel = () => (
  <div className="night grid gap-8 rounded-[28px] p-5 md:p-7 lg:grid-cols-2 lg:items-center">
    <div aria-hidden="true" className="relative grid min-h-72 place-items-center overflow-hidden rounded-[20px] bg-white/5 max-lg:hidden">
      <div className="relative w-72 rounded-2xl rounded-tr-none bg-white/10 p-6 ring-1 ring-white/15 before:absolute before:-top-8 before:right-0 before:h-8 before:w-28 before:rounded-t-xl before:bg-white/10">
        <span className="grid size-12 place-items-center rounded-xl bg-accent text-night"><Icon name="bulb" className="size-7" /></span>
        {[90, 75, 45].map(w => <i key={w} className="mt-3.5 block h-2.5 rounded-full bg-white/30" style={{ width: `${w}%` }} />)}
        <span className="absolute -bottom-4 -right-4 grid size-12 place-items-center rounded-full bg-paper text-ink"><Icon name="search" className="size-6" /></span>
      </div>
    </div>
    <div className="min-w-0 p-2 md:p-4"><h2 className="text-4xl md:text-5xl"><Duo>Have an idea, or half of one?</Duo></h2><p className="mt-3 text-lg">Type it in your own words. You see how many sellers we found before you pay.</p><IdeaInput /></div>
  </div>
);

// ---------- Questions: one opens at a time ----------
export const Questions = () => (
  <div className="night rounded-[28px] px-5 py-12 md:px-12 md:py-16">
    <Top title="Questions people ask" dark>Can&apos;t find yours? <Link href="/contact" className="underline underline-offset-4">Ask us</Link></Top>
    <div className="mx-auto mt-9 grid max-w-4xl gap-3">{FAQ.map(([q, a]) => (
      <details key={q} name="home-faq" className="group rounded-2xl bg-white/7 ring-1 ring-white/12 open:bg-white/10">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 pb-3.5 pt-4.5 text-lg font-semibold [&::-webkit-details-marker]:hidden">{q}<svg viewBox="0 0 10 6" className="mb-1 w-3 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m1 1 4 4 4-4" /></svg></summary>
        <p className="px-5 pb-5 text-lg text-white">{a}</p>
      </details>
    ))}</div>
  </div>
);
