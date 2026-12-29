"use client";

import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { searchWords } from "@/lib/checks";
import type { Idea } from "@/lib/engine";
import { marketSize, short } from "@/lib/report";
import { inPath } from "@/lib/address";
import { changeIdea, useOpenIdea } from "@/lib/store";
import { pathOf, slugOf, type Tool } from "@/lib/tools";
import { Icon } from "./Icon";

export type PartInfo = { id: string; name: string; icon: string };
export const CARD = "rounded-3xl bg-paper p-5 lift";

// One part of a report, with its own title. All parts are on the page, one under the other.
export function Part({ id, title, text, icon, children }: { id: string; title: string; text: string; icon: string; children: React.ReactNode }) {
  return (
    <section id={`part-${id}`} aria-label={title} className="mt-8 scroll-mt-24 first-of-type:mt-5 md:scroll-mt-38">
      <div className="mb-4 flex items-center gap-3.5"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-cover text-white"><Icon name={icon} className="size-6" /></span><div className="min-w-0"><h2 className="text-3xl leading-none">{title}</h2><p className="mt-1 max-w-[80ch] leading-snug">{text}</p></div></div>
      <div className="grid gap-3">{children}</div>
    </section>
  );
}
export const Card = ({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) => <div className={`${CARD} min-w-0 ${className}`}>{title && <h3 className="mb-3 text-xl">{title}</h3>}{children}</div>;
export const List = ({ items, empty }: { items: string[]; empty: string }) => items.length ? <ul className="grid list-disc gap-1.5 pl-5">{items.map(x => <li key={x}>{x}</li>)}</ul> : <p className="text-soft">{empty}</p>;
export const Later = ({ children }: { children: React.ReactNode }) => <p className="rounded-lg border border-dashed border-edge px-4 pb-2 pt-3 text-base text-soft">{children}</p>;

// The whole report on one page, with buttons that jump to a part and show where you are.
// Each part has its own address, so a bookmark opens at the right place. openPart() goes to one from anywhere on the page.
export const openPart = (id: string) => dispatchEvent(new CustomEvent("open-part", { detail: id }));
const show = (id: string) => document.getElementById(`part-${id}`)?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
export function Parts({ tool, parts, children }: { tool: Tool; parts: PartInfo[]; children: React.ReactNode }) {
  const word = inPath(usePathname()).part, idea = useOpenIdea()?.id, asked = parts.find(p => slugOf(p.name) === word)?.id;
  const [at, setAt] = useState(parts[0].id), bar = useRef<HTMLDivElement>(null);
  const go = (id: string) => {
    const n = parts.findIndex(p => p.id === id), to = pathOf(tool, n > 0 ? parts[n].name : "", idea);
    if (n < 0) return;
    if (to !== location.pathname) history.pushState(null, "", to);
    show(id);
  };
  const goTo = useEffectEvent((e: Event) => go((e as CustomEvent<string>).detail));
  useEffect(() => {
    addEventListener("open-part", goTo);
    return () => removeEventListener("open-part", goTo);
  }, []);
  useEffect(() => { if (asked) show(asked); }, [asked]);
  // The part under the top of the screen is the one being read.
  useEffect(() => {
    const seen = new IntersectionObserver(list => { for (const x of list) if (x.isIntersecting) setAt(x.target.id.slice(5)); }, { rootMargin: "-34% 0px -65% 0px" });
    for (const p of parts) { const el = document.getElementById(`part-${p.id}`); if (el) seen.observe(el); }
    return () => seen.disconnect();
  }, [parts]);
  // Keeps the button of the part being read in view when the row is wider than the screen.
  useEffect(() => { const on = bar.current?.querySelector<HTMLElement>("[aria-current]"); if (on && bar.current) bar.current.scrollLeft = on.offsetLeft - 40; }, [at]);
  return (
    <>
      <nav ref={bar} aria-label="Parts of this report" className="relative z-20 mt-4 flex w-fit max-w-full gap-1 overflow-x-auto rounded-3xl bg-paper p-1 lift-sm [scrollbar-width:none] md:sticky md:top-2.5">
        {parts.map(p => <button key={p.id} aria-current={at === p.id ? "location" : undefined} onClick={() => go(p.id)} className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 pb-1.5 pt-2.5 font-medium ${at === p.id ? "bg-cover text-white" : "hover:bg-tint"}`}>{parts.length < 8 && <Icon name={p.icon} className="mb-1 size-4.5" />}{p.name}</button>)}
      </nav>
      {children}
    </>
  );
}

export function NumberBox({ label, value, onChange, unit, max }: { label: string; value: number; onChange: (n: number) => void; unit?: string; max?: number }) {
  return (
    <label className="flex flex-col justify-end font-medium leading-snug">{label}
      <span className="relative mt-1.5 block">{unit && <span className={`pointer-events-none absolute inset-y-1.5 grid w-9 place-items-center rounded-[10px] bg-paper pt-0.5 font-bold text-brand lift-sm ${unit === "₹" ? "left-1.5" : "right-1.5"}`}>{unit}</span>}
      <input type="number" min={0} max={max} inputMode="decimal" className={`field block w-full ${unit === "₹" ? "pl-13!" : unit ? "pr-13!" : ""}`} value={value || ""} placeholder="0" onChange={e => onChange(Math.min(max ?? 1e12, Math.max(0, Number(e.target.value) || 0)))} /></span>
    </label>
  );
}
export const PriceBox = ({ idea }: { idea: Idea }) => <NumberBox label="Your price" unit="₹" value={Number(idea.price) || 0} onChange={n => changeIdea(idea.id, { price: n ? String(n) : "", edited: true })} />;

// TAM, SAM and SOM from three numbers the person types.
export function Sizer({ idea }: { idea: Idea }) {
  const m = idea.market ?? { people: 0, fit: 10, share: 1 };
  const save = (change: Partial<typeof m>) => changeIdea(idea.id, { market: { ...m, ...change } });
  const size = marketSize(idea);
  const rings = size && [["Everyone (TAM)", size.all, 100, "bg-line text-ink"], ["Fits your offer (SAM)", size.fit, 72, "bg-accent text-night"], ["You could win (SOM)", size.share, 44, "bg-cover text-white"]] as const;
  return (
    <Card title="How big is it?">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <NumberBox label="People who have this problem" value={m.people} onChange={people => save({ people })} />
        <NumberBox label="Fit your offer" unit="%" max={100} value={m.fit} onChange={fit => save({ fit })} />
        <NumberBox label="You could win" unit="%" max={100} value={m.share} onChange={share => save({ share })} />
        <PriceBox idea={idea} />
      </div>
      {rings ? (
        <>
          <ul className="mt-6 grid gap-2">{rings.map(([name, n, w, look]) => <li key={name} className={`mx-auto flex flex-wrap justify-between gap-x-4 rounded-lg px-4 pb-2 pt-3.5 max-sm:w-full! ${look}`} style={{ width: `${w}%` }}><span>{name}</span><strong className="text-xl font-bold leading-tight">{short(n)}</strong></li>)}</ul>
          <p className="mt-4 text-soft">That is {size.customers.toLocaleString("en-IN")} customers a year. If that many looks impossible for you, lower the last percentage.</p>
        </>
      ) : <p className="mt-4 text-soft">Type how many people have this problem, and your price. Government reports and Facebook&apos;s ad tool (it shows an audience size) are good places to look.</p>}
    </Card>
  );
}

// Ready-made searches, so the person can read real complaints.
export function Hunt({ idea }: { idea: Idea }) {
  const words = searchWords(idea.base), q = encodeURIComponent(words);
  const links = [
    ["Complaints on Google", `https://www.google.com/search?q=${encodeURIComponent(`${words} problem OR complaint OR "not working"`)}`], ["Reddit", `https://www.reddit.com/search/?q=${q}`],
    ["Quora", `https://www.quora.com/search?q=${q}`], ["YouTube", `https://www.youtube.com/results?search_query=${q}`], ["LinkedIn posts", `https://www.linkedin.com/search/results/content/?keywords=${q}`],
  ];
  return (
    <Card title="Find real customers">
      <p className="mb-4 text-soft">These open a search for &quot;{words}&quot;. Read what people complain about, then talk to three of them.</p>
      <div className="flex flex-wrap gap-3">{links.map(([name, href]) => <a key={name} href={href} target="_blank" rel="noreferrer" className="btn">{name}</a>)}</div>
    </Card>
  );
}

// Each seller as a dot: how long they advertise against their price.
export function PriceMap({ idea }: { idea: Idea }) {
  const dots = (idea.evidence?.examples ?? []).filter(x => x.price);
  if (dots.length < 2) return null;
  const prices = dots.map(d => d.price!), top = Math.max(...prices) * 1.1, long = Math.max(60, ...dots.map(d => d.days)) * 1.1;
  return (
    <Card title="Price and staying power">
      <div role="img" aria-label={dots.map(d => `${d.name}: ₹${d.price}, ${d.days} days`).join("; ")} className="relative ml-1 h-72 border-b-2 border-l-2 border-ink">
        {dots.map((d, n) => (
          <span key={d.name} className="group absolute" style={{ left: `${(d.days / long) * 100}%`, bottom: `${(d.price! / top) * 100}%` }} title={`${d.name}: ₹${d.price}, ${d.days} days`}>
            <b className="absolute -ml-3.5 -mt-3.5 grid size-7 place-items-center rounded-full bg-cover pt-1 text-base leading-none text-white shadow-[0_0_0_2px_white]">{n + 1}</b>
          </span>
        ))}
      </div>
      <p className="mt-2 flex justify-between text-base text-soft"><span>Up: higher price (to ₹{Math.max(...prices)})</span><span>Right: ads run longer (to {Math.max(...dots.map(d => d.days))} days)</span></p>
      <ol className="mt-4 grid gap-1 sm:grid-cols-2">{dots.map((d, n) => <li key={d.name}><strong>{n + 1}.</strong> {d.name}, ₹{d.price}, {d.days} days</li>)}</ol>
    </Card>
  );
}
