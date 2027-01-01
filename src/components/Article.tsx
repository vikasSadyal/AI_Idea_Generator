import { Duo } from "@/components/Duo";
import Link from "next/link";
import { ADS, SELLERS_READ, STRONG_TOPICS, TOPICS } from "./ScoreSpread";
import { Icon } from "./Icon";

export type Fact = readonly [big: string, label: string];
const RESEARCH: Fact[] = [[ADS.toLocaleString("en-IN"), "real ads read"], [SELLERS_READ.toLocaleString("en-IN"), "sellers behind them"], [String(TOPICS), "subjects scored"], [String(STRONG_TOPICS), "scored 50 or more"]];
const NEXT = [["shield", "Business idea validator", "/business-idea-validator"], ["bulb", "Six ideas from real ads", "/examples"], ["warning", "Why ideas fail", "/why-ideas-fail"], ["calculator", "Calculators and templates", "/tools"], ["book", "Guides", "/guides"], ["file", "Research notes", "/blog"], ["shield", "How we score", "/method"], ["question", "Questions and answers", "/faq"], ["layers", "Glossary", "/glossary"], ["wallet", "Pricing", "/pricing"]] as const;

// The public pages: a heading band with four facts, the page itself, and where to go next. All of it uses the full width.
export function Article({ title, intro, facts = RESEARCH, here = "", children }: { title: string; intro: string; facts?: readonly Fact[]; here?: string; children: React.ReactNode }) {
  return (
    <main>
      <div className="full pt-6"><div className="night rounded-[28px]">
        <div className="grid gap-x-14 gap-y-8 px-6 py-12 md:px-12 md:py-16 lg:grid-cols-[1.35fr_1fr] lg:items-center">
          <div>
            <h1 className="max-w-[22ch] text-5xl [font-stretch:80%] md:text-7xl"><Duo>{title}</Duo></h1>
            <p className="mt-4 max-w-[60ch] text-xl text-white">{intro}</p>
          </div>
          <dl className="grid grid-cols-2 gap-3">{facts.map(([big, label]) => <div key={label} className="flex flex-col-reverse justify-end rounded-xl bg-white/12 px-5 pb-3 pt-4"><dt className="leading-snug">{label}</dt><dd className="text-4xl font-bold leading-tight text-accent [font-stretch:78%] md:text-5xl">{big}</dd></div>)}</dl>
        </div>
      </div></div>
      <div className="full py-12">{children}</div>
      <section aria-label="Where to go next" className="full pb-4">
        <div className="grid gap-6 rounded-2xl bg-paper p-6 lift md:p-8 xl:grid-cols-[1fr_2.6fr] xl:items-center">
          <div><h2 className="text-3xl"><Duo>Have an idea in mind?</Duo></h2><p className="mb-5 mt-2 text-lg text-soft">See if sellers already pay to advertise it.</p><Link href="/app/ideas" className="btn btn-accent btn-lg">Check my idea</Link></div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{NEXT.filter(n => n[2] !== here).slice(0, 8).map(([icon, name, href]) => <li key={href}><Link href={href} className="flex h-full items-center gap-3 rounded-xl bg-cream px-4 pb-3 pt-3.5 font-semibold leading-tight hover:bg-tint"><Icon name={icon} className="size-6 shrink-0 text-brand" />{name}</Link></li>)}</ul>
        </div>
      </section>
    </main>
  );
}
