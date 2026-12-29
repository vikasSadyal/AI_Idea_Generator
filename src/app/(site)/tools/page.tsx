import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/Article";
import { Icon } from "@/components/Icon";
import { CALCULATORS } from "@/lib/calculators";
import { Section, StepCards } from "@/components/PageParts";
import { TEMPLATES } from "@/lib/library";
import { TOOL_ORDER, TOOLS_ASK } from "@/lib/pagewords";

export const metadata: Metadata = { title: "Free business calculators and templates", description: "Free business calculators and templates in simple English, with prices in rupees. No account needed." };

const Card = ({ href, icon, name, text }: { href: string; icon: string; name: string; text: string }) => (
  <li><Link href={href} className="raised raised-link group flex h-full gap-4 rounded-lg p-5"><span className="grid size-11 shrink-0 place-items-center rounded-lg bg-cover text-accent"><Icon name={icon} className="size-6" /></span><span><span className="block text-xl font-semibold leading-tight group-hover:underline">{name}</span><span className="mt-1 block text-soft">{text}</span></span></Link></li>
);

export default function Tools() {
  return (
    <Article title="Free tools for a new idea" intro="Work out the numbers and write the plan. Everything runs in your browser, with no account." here="/tools" facts={[[String(CALCULATORS.length), "calculators"], [String(TEMPLATES.length), "templates"], ["₹0", "to use all of them"], ["No account", "needed"]]}>
      <section id="calculators" className="scroll-mt-36">
        <h2 className="text-4xl [font-stretch:80%]">Calculators</h2>
        {(["Before you start", "While you sell", "Market and money"] as const).map(group => (
          <div key={group} className="mt-7"><h3 className="mb-3 text-xl">{group}</h3><ul className={`grid gap-4 sm:grid-cols-2 ${group === "Market and money" ? "xl:grid-cols-4" : "lg:grid-cols-3"}`}>{CALCULATORS.filter(c => c.group === group).map(c => <Card key={c.slug} href={`/calculators/${c.slug}`} icon={c.icon} name={c.name} text={c.summary} />)}</ul></div>
        ))}
      </section>
      <section id="templates" className="mt-16 scroll-mt-36">
        <h2 className="text-4xl [font-stretch:80%]">Templates</h2>
        <ul className="mt-7 flex flex-wrap gap-4 *:grow *:basis-80">{TEMPLATES.map(t => <Card key={t.slug} href={`/templates/${t.slug}`} icon={t.icon} name={t.name} text={t.summary} />)}</ul>
      </section>
      <Section title="Which one first?" text="If you don't know where to start, go in this order."><StepCards items={TOOL_ORDER} /></Section>
      <Section title="Before you use them"><dl className="grid gap-5 md:grid-cols-2">{TOOLS_ASK.map(([q, a]) => <div key={q} className="raised rounded-xl p-6"><dt className="text-2xl font-bold leading-tight [font-stretch:88%]">{q}</dt><dd className="mt-2 text-lg text-soft">{a}</dd></div>)}</dl></Section>
    </Article>
  );
}
