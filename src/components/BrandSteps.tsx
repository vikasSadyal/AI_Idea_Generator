"use client";

import Link from "next/link";
import { useState } from "react";
import type { Idea } from "@/lib/engine";
import { adIdeas, brandOf, businessPlan, emails, leanCanvas, lineIdeas, logoSvg, LOOKS, lookOf, nameIdeas, SHAPES, ugcScripts, VOICES, WEEK, type Brand } from "@/lib/brand";
import { moneyPlan, priceOf, rupees } from "@/lib/report";
import { changeIdea } from "@/lib/store";
import { pathOf, type Tool } from "@/lib/tools";
import { track } from "@/lib/track";
import { Icon } from "./Icon";
import { MoneyPart } from "./MoneyPart";
import { Card } from "./ReportParts";
import { RivalsPart } from "./RivalsPart";
import { SUN, Tiles, type TileInfo } from "./Tiles";

const Head = ({ text }: { text: string }) => <p className="mb-3 max-w-[80ch]">{text}</p>;
function Copy({ text, label = "Copy" }: { text: string; label?: string }) {
  const [state, setState] = useState("");
  return <button className="btn" onClick={() => { track("copy"); navigator.clipboard.writeText(text).then(() => setState("Copied"), () => setState("Couldn't copy")); }}><span aria-live="polite">{state || label}</span></button>;
}
const Pick = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => <button aria-pressed={on} onClick={onClick} className={`rounded-lg px-4 pb-2 pt-3 text-left ${on ? "bg-cover text-white" : "bg-paper lift-sm hover:bg-tint"}`}>{children}</button>;
const logoUrl = (b: Brand) => `data:image/svg+xml,${encodeURIComponent(logoSvg(b))}`;
function useBrand(idea: Idea) {
  return [brandOf(idea), (change: Partial<Brand>) => changeIdea(idea.id, { brand: { ...idea.brand, ...change } })] as const;
}

// The brand as it looks now. It stays beside the tools of the brand studio and changes with every choice.
const CHOICES = [["name", "Name"], ["line", "One line"], ["voice", "How you talk"], ["shape", "Logo"], ["look", "Colours"]] as const;
function BrandSide({ idea, children }: { idea: Idea; children: React.ReactNode }) {
  const b = brandOf(idea), look = lookOf(b), chosen = CHOICES.filter(([id]) => idea.brand?.[id]).length;
  return (
    <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="grid min-w-0 gap-3">{children}</div>
      <section aria-label="Your brand so far" className="rounded-2xl bg-paper p-4 lift-sm lg:sticky lg:top-24">
        <h2 className="text-xl">Your brand so far</h2>
        <div className="mt-3 grid min-h-52 content-between gap-6 rounded-xl p-5" style={{ background: look.main, color: "white" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- drawn in the browser */}
          <img src={logoUrl({ ...b, look: b.look })} alt="" width={64} height={64} className="rounded-2xl" style={{ background: look.pale, padding: 6 }} />
          <p className="[overflow-wrap:anywhere]"><strong className="block text-3xl leading-tight" style={{ color: look.bright }}>{b.name}</strong><span className="leading-snug">{b.line}</span></p>
        </div>
        <p className="mt-4 flex justify-between gap-3"><strong className="font-semibold">You have chosen</strong><span className="text-soft">{chosen} of {CHOICES.length}</span></p>
        <ul className="mt-2 flex flex-wrap gap-1.5">{CHOICES.map(([id, name]) => { const on = Boolean(idea.brand?.[id]); return <li key={id} className={`flex items-center gap-1 rounded-full px-3 pb-0.5 pt-1.5 ${on ? "bg-accent font-medium" : "bg-page text-soft"}`}>{on && <Icon name="tick" className="mb-1 size-4" />}{name}</li>; })}</ul>
        {chosen < CHOICES.length && <p className="mt-3 text-soft">{chosen ? "The rest" : "All of this"} is our suggestion until you pick.</p>}
      </section>
    </div>
  );
}

// The numbers above the business planner's three tools.
function PlannerTiles({ idea, first }: { idea: Idea; first: TileInfo }) {
  const money = moneyPlan(idea), price = priceOf(idea), ask = "Fill in the Financial plan";
  return <Tiles tiles={[first,
    { name: "Your price", value: price ? rupees(price) : "–", note: idea.evidence?.price ? `Sellers usually start at ₹${idea.evidence.price}` : "For one order", icon: "rupee" },
    { name: "You keep per customer", value: money ? rupees(money.each) : "–", note: money ? "After costs and ads" : ask, icon: "wallet" },
    { name: "Customers to break even", value: money ? money.needed ?? "Never" : "–", note: money ? "In a month" : ask, icon: "scale" }]} />;
}

export function PlanStep({ idea }: { idea: Idea }) {
  const parts = businessPlan(idea), missing = parts.filter(p => p.missing).length;
  const text = `${idea.title}\n\n${parts.map(p => `${p.title}\n${p.missing ? "[to add]" : p.text}`).join("\n\n")}`;
  return (
    <>
      <PlannerTiles idea={idea} first={{ name: "Business plan", value: `${parts.length - missing} of ${parts.length}`, note: missing ? "parts are ready" : "parts are ready. Read it once more", icon: "file", done: ((parts.length - missing) / parts.length) * 100 }} />
      <div className="grid items-start gap-3 lg:grid-cols-[250px_minmax(0,1fr)]">
        <nav aria-label="Parts of the plan" className="rounded-2xl bg-paper p-3 lift-sm max-lg:hidden lg:sticky lg:top-24">
          <ol className="grid gap-0.5">{parts.map((p, n) => <li key={p.title}><button onClick={() => document.getElementById(`plan-${n}`)?.scrollIntoView({ block: "center" })} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-page"><span className={`grid size-6 shrink-0 place-items-center rounded-full ${p.missing ? "bg-tint" : "bg-cover text-white"}`}>{p.missing ? <span className="sr-only">To add</span> : <Icon name="tick" className="size-3.5" />}</span><span className={`pt-1 leading-tight ${p.missing ? "text-soft" : ""}`}>{p.title}</span></button></li>)}</ol>
        </nav>
        <div className="grid gap-5 rounded-2xl bg-paper p-5 lift-sm md:p-7">{parts.map((p, n) => <section key={p.title} id={`plan-${n}`}><h2 className="text-xl">{p.title}</h2><p className={`mt-1 max-w-[70ch] ${p.missing ? "rounded-lg bg-tint/60 px-3 pb-1.5 pt-2.5" : ""}`}>{p.text}</p></section>)}</div>
      </div>
      <div className="mt-7"><Copy text={text} label="Copy the plan" /></div>
    </>
  );
}

export function BrandStep({ idea }: { idea: Idea }) {
  const [b, save] = useBrand(idea);
  return (
    <>
      <BrandSide idea={idea}>
        <Card title="One line that explains you"><div className="grid gap-2.5">{lineIdeas(idea).map(n => <Pick key={n} on={b.line === n} onClick={() => save({ line: n })}>{n}</Pick>)}</div><label className="mt-5 block font-medium">Or write your own<input className="field mt-1 block w-full" maxLength={90} value={b.line} onChange={e => save({ line: e.target.value })} /></label></Card>
        <Card title="How you talk"><div className="grid gap-3 md:grid-cols-3">{VOICES.map(v => <Pick key={v.name} on={b.voice === v.name} onClick={() => save({ voice: v.name })}><strong className="text-lg">{v.name}</strong><span className="block">{v.text}</span><span className="mt-2 block">&quot;{v.hello}&quot;</span></Pick>)}</div></Card>
      </BrandSide>
    </>
  );
}

export function LookStep({ idea }: { idea: Idea }) {
  const [b, save] = useBrand(idea), look = lookOf(b), voice = VOICES.find(v => v.name === b.voice) ?? VOICES[0];
  return (
    <>
      <BrandSide idea={idea}>
        <Card title="Pick your colours"><div className="grid grid-cols-2 gap-3 md:grid-cols-3">{LOOKS.map(l => <Pick key={l.name} on={b.look === l.name} onClick={() => save({ look: l.name })}><span className="mb-2 flex overflow-hidden rounded-md">{[l.main, l.bright, l.pale].map(c => <i key={c} className="h-10 flex-1" style={{ background: c }} />)}</span>{l.name}</Pick>)}</div><p className="mt-4 text-soft">Use them everywhere, so people remember you. Colour codes: {look.main}, {look.bright}, {look.pale}</p></Card>
        <Card title="On a post">
          <div className="grid min-h-44 place-items-center rounded-xl p-6 text-center" style={{ background: look.pale, color: look.main }}><p className="text-2xl font-bold leading-tight">{voice.hello}<span className="mt-3 block text-lg font-normal">{b.name}</span></p></div>
        </Card>
      </BrandSide>
    </>
  );
}

// The four other tools of the marketing studio, with what is ready in each.
const READY: { tool: Tool; name: string; n: number; what: string; text: string; icon: string }[] = [
  { tool: "creatives", name: "Ad creatives", n: 3, what: "ads", text: "Three angles, with your name and colours.", icon: "megaphone" }, { tool: "emails", name: "Email sequence", n: 4, what: "emails", text: "From the first hello to a second order.", icon: "chat" },
  { tool: "social", name: "Social media", n: 7, what: "posts", text: "One for each day of the week.", icon: "heart" }, { tool: "ugc", name: "UGC scripts", n: 3, what: "scripts", text: "30-second videos for a phone.", icon: "slides" },
];
const DAYS = [["Day 1", "Start two ads", "They open a WhatsApp chat. Show them in your city only."], ["Day 3", "Stop the weaker one", "Keep the ad that brings more chats."], ["Day 7", "Count paid orders", "Write them in the validator, under Test it."]];

export function AdsStep({ idea }: { idea: Idea }) {
  return (
    <>
      <Tiles tiles={[
        { name: "Money for the first test", value: "₹2,000", note: "Our rule of thumb, not a promise", icon: "wallet" }, { name: "Each day", value: "₹285", note: "For 7 days", icon: "clock" },
        { name: "Spent so far", value: rupees(idea.spend), note: "You type this under Test it", icon: "rupee", done: Math.min(100, (idea.spend / 2000) * 100) }, { name: "Paid orders", value: `${idea.paid} of 5`, note: "Get 5 before you build", icon: "tick", done: Math.min(100, idea.paid * 20) },
      ]} />
      <Card title="Your first week">
        <ol className="grid gap-4 md:grid-cols-3 md:gap-0">{DAYS.map(([day, what, how], n) => (
          <li key={day} className="relative md:pr-6">{n < 2 && <i className="absolute left-4 right-0 top-3.5 h-1 rounded-full bg-tint max-md:hidden" />}
            <span className={`relative grid size-8 place-items-center rounded-full pt-1 font-bold ${n ? "bg-tint" : "bg-accent"}`}>{n + 1}</span><p className="mt-2 text-soft">{day}</p><h3 className="text-xl leading-tight">{what}</h3><p className="mt-1">{how}</p></li>))}</ol>
      </Card>
      <h2 className="mb-2 mt-5 text-xl">Ready for you</h2>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{READY.map(r => (
        <li key={r.tool}><Link href={pathOf(r.tool)} className="raised raised-link flex size-full flex-col rounded-2xl p-4 text-left">
          <span className="flex items-start justify-between gap-2"><strong className="pt-1 font-semibold">{r.name}</strong><span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent/45 text-brand"><Icon name={r.icon} className="size-4.5" /></span></span>
          <span className="text-3xl font-bold leading-tight">{r.n} <span className="text-lg font-medium">{r.what}</span></span><span className="text-soft">{r.text}</span></Link></li>))}</ul>
    </>
  );
}

export function NameStep({ idea }: { idea: Idea }) {
  const [b, save] = useBrand(idea), q = encodeURIComponent(b.name);
  return (
    <>
      <BrandSide idea={idea}>
        <Card title="Ideas for a name">
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">{nameIdeas(idea).map(n => <Pick key={n} on={b.name === n} onClick={() => save({ name: n })}><span className="text-lg font-semibold leading-tight">{n}</span></Pick>)}</div>
          <label className="mt-5 block font-medium">Or write your own<input className="field mt-1 block w-full max-w-md" maxLength={40} value={b.name} onChange={e => save({ name: e.target.value })} /></label>
        </Card>
        <Card title="Is it free to use?">
          <p className="text-soft">We haven&apos;t checked. Look in these three places before you print anything.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">{[["Search Google", "Is another business using it?", `https://www.google.com/search?q=${q}`], ["Search Instagram", "Is the page name taken?", `https://www.google.com/search?q=site%3Ainstagram.com+${q}`], ["Trademark search", "Does somebody own it in India?", "https://tmrsearch.ipindia.gov.in/tmrpublicsearch/"]].map(([name, ask, href]) => <a key={name} className="tile rounded-xl px-4 pb-2.5 pt-3.5 leading-snug hover:bg-accent/45" href={href} target="_blank" rel="noreferrer"><strong className="block font-semibold underline">{name}</strong>{ask}</a>)}</div>
        </Card>
      </BrandSide>
    </>
  );
}

export function LogoStep({ idea }: { idea: Idea }) {
  const [b, save] = useBrand(idea);
  return (
    <BrandSide idea={idea}>
      <Card title="Pick a shape">
        <div className="grid gap-3 sm:grid-cols-3">{SHAPES.map(s => <Pick key={s} on={b.shape === s} onClick={() => save({ shape: s })}>
          {/* eslint-disable-next-line @next/next/no-img-element -- drawn in the browser */}
          <span className="mb-3 mt-1 grid place-items-center rounded-lg bg-paper py-5"><img src={logoUrl({ ...b, shape: s })} alt="" width={120} height={120} /></span><span className="block text-center font-semibold">{s}</span></Pick>)}</div>
        <div className="mt-5 flex flex-wrap items-center gap-4"><a className="btn btn-main" href={logoUrl(b)} download={`${b.name || "logo"}.svg`} onClick={() => track("logo")}>Download logo</a><p className="min-w-0 flex-1 basis-60 text-soft">A simple logo with your first letter, to start with. Change the colours under Visual identity.</p></div>
      </Card>
    </BrandSide>
  );
}

export function CreativesStep({ idea }: { idea: Idea }) {
  const b = brandOf(idea), look = lookOf(b);
  return (
    <>
      <Head text="Three ads with different angles. Run two, and stop the weaker one after 3 days." />
        <div className="grid gap-6 lg:grid-cols-3">{adIdeas(idea).map(ad => (
          <Card key={ad.name} title={ad.name}>
            <div className="overflow-hidden rounded-lg lift-sm">
              <p className="flex items-center gap-2 px-3 pt-3 font-semibold">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoUrl(b)} alt="" width={32} height={32} />{b.name}</p>
              <p className="whitespace-pre-line px-3 pb-3 pt-2 text-base">{ad.text}</p>
              <p className="grid min-h-40 place-items-center px-4 pt-2 text-center text-2xl font-bold leading-tight" style={{ background: look.main, color: look.bright }}>{ad.head}</p>
            </div>
            <div className="mt-4"><Copy text={`${ad.head}\n\n${ad.text}`} /></div>
          </Card>))}</div>
    </>
  );
}

export function SocialStep({ idea }: { idea: Idea }) {
  return (
    <>
      <Head text={`One week of posts for ${brandOf(idea).name}. Repeat it with new pictures.`} />
      <ol className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7">{WEEK.map(([day, text], n) => { const today = n === (new Date().getDay() + 6) % 7; return <li key={day} className={`min-h-36 rounded-2xl p-4 lift-sm ${today ? SUN : "bg-paper"}`}><h3 className="text-xl">{day}</h3>{today && <p className="font-medium">Today</p>}<p className="mt-2 leading-snug">{text}</p></li>; })}</ol>
      <div className="mt-7"><Copy text={WEEK.map(d => d.join(": ")).join("\n")} label="Copy the week" /></div>
    </>
  );
}

export function EmailsStep({ idea }: { idea: Idea }) {
  return (
    <>
      <Head text="Four short emails from first hello to a second order. Only write to people who gave you their email." />
      <div className="grid gap-6 lg:grid-cols-2">{emails(idea).map(m => <Card key={m.when} title={m.when}><p className="font-semibold">Subject: {m.subject}</p><p className="mb-4 mt-2 whitespace-pre-line">{m.text}</p><Copy text={`Subject: ${m.subject}\n\n${m.text}`} /></Card>)}</div>
      <p className="mt-6 text-soft">Words in [brackets] are for you to fill in. Always give people a way to stop your emails.</p>
    </>
  );
}

export function UgcStep({ idea }: { idea: Idea }) {
  return (
    <>
      <Head text="UGC means videos that look like a normal person made them. Three scripts of about 30 seconds, for a phone." />
      <div className="grid gap-6 xl:grid-cols-3">{ugcScripts(idea).map(v => <Card key={v.name} title={v.name}><ol className="mb-4 grid gap-4">{v.scenes.map(([time, show, say]) => <li key={time}><strong className="font-semibold">{time}</strong><span className="block text-soft">Show: {show}</span><span className="block">Say: &quot;{say}&quot;</span></li>)}</ol><Copy text={v.scenes.map(([time, show, say]) => `${time}\nShow: ${show}\nSay: "${say}"`).join("\n\n")} /></Card>)}</div>
      <p className="mt-6 max-w-[70ch] text-soft">If you pay someone or give them a free order, they must say so in the video. Never ask an actor to pretend to be a customer.</p>
    </>
  );
}

// The usual places of the nine boxes: problem on the left, customers on the right, money at the bottom.
const PLACE: Record<string, string> = {
  Problem: "xl:col-span-2 xl:row-span-2 xl:col-start-1 xl:row-start-1", Solution: "xl:col-span-2 xl:col-start-3 xl:row-start-1", "Key numbers": "xl:col-span-2 xl:col-start-3 xl:row-start-2", "Why choose you": "xl:col-span-2 xl:row-span-2 xl:col-start-5 xl:row-start-1",
  "Unfair advantage": "xl:col-span-2 xl:col-start-7 xl:row-start-1", Channels: "xl:col-span-2 xl:col-start-7 xl:row-start-2", Customers: "xl:col-span-2 xl:row-span-2 xl:col-start-9 xl:row-start-1", Costs: "xl:col-span-5 xl:col-start-1 xl:row-start-3", "Money in": "xl:col-span-5 xl:col-start-6 xl:row-start-3",
};
const BOX_ICONS: Record<string, string> = { Problem: "warning", Solution: "bulb", "Key numbers": "bars", "Why choose you": "heart", "Unfair advantage": "shield", Channels: "megaphone", Customers: "people", Costs: "wallet", "Money in": "rupee" };
export function CanvasStep({ idea }: { idea: Idea }) {
  const boxes = leanCanvas(idea), missing = boxes.filter(x => x.missing).length;
  return (
    <>
      <PlannerTiles idea={idea} first={{ name: "Lean canvas", value: `${9 - missing} of 9`, note: "boxes are filled in", icon: "grid", done: ((9 - missing) / 9) * 100 }} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-10">{boxes.map(x => (
        <section key={x.title} className={`min-w-0 rounded-2xl p-4 lift-sm ${PLACE[x.title] ?? ""} ${x.title === "Why choose you" ? SUN : "bg-paper"}`}>
          <h2 className="flex items-center gap-2 text-xl"><Icon name={BOX_ICONS[x.title]} className="mb-1 size-4.5 text-brand" />{x.title}</h2><p className={`mt-1 leading-snug ${x.missing ? "rounded-lg bg-tint/60 px-3 pb-1.5 pt-2.5" : ""}`}>{x.text}</p>
        </section>))}</div>
      <div className="mt-7"><Copy text={boxes.map(x => `${x.title}\n${x.missing ? "[to add]" : x.text}`).join("\n\n")} label="Copy the canvas" /></div>
    </>
  );
}

export function MoneyStep({ idea }: { idea: Idea }) {
  const m = idea.money, filled = [priceOf(idea), m?.cost, m?.ad, m?.customers, m?.fixed, m?.start].filter(Boolean).length;
  return <><PlannerTiles idea={idea} first={{ name: "Financial plan", value: `${filled} of 6`, note: filled < 6 ? "numbers typed. A guess is fine" : "numbers typed", icon: "calculator", done: (filled / 6) * 100 }} /><div className="grid gap-3"><MoneyPart idea={idea} /></div></>;
}
export const RivalsStep = ({ idea }: { idea: Idea }) => <><Head text="Sellers whose Facebook ads we read, longest running first." /><div className="grid gap-6"><RivalsPart idea={idea} /></div></>;
