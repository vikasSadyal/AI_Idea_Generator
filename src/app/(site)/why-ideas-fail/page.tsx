import { Duo } from "@/components/Duo";
import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/Article";
import { Icon } from "@/components/Icon";
import { Cards, Section } from "@/components/PageParts";
import research from "@/data/research.json";
import { FAILS } from "@/lib/library";
import { FAIL_SIGNS, FAIL_TOOLS } from "@/lib/pagewords";

export const metadata: Metadata = { title: "Why business ideas fail", description: "Six common reasons business ideas fail, what to do about each, and weak ideas from our own research." };

// Subjects from our own research that scored low.
const WEAK = ["resume template", "trading journal", "salon software", "typing course"].flatMap(base => research.topics.filter(t => t.base === base));

export default function WhyIdeasFail() {
  return (
    <Article title="Why ideas fail" intro="Six mistakes to look for in your own idea, and what to do about each one." here="/why-ideas-fail" facts={[["6", "common mistakes"], ["5", "paid orders before you build"], [String(research.topics.filter(t => t.evidence.score < 25).length), `of ${research.topics.length} subjects scored below 25`], ["₹2,000", "is enough for a first test"]]}>
      <ol className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {FAILS.map(f => (
          <li key={f.id} id={f.id} className="raised scroll-mt-40 rounded-xl p-6 target:outline-4 target:outline-offset-4 target:outline-bright md:p-7">
            <Icon name={f.icon} className="size-9 text-brand" />
            <h2 className="mt-3 text-3xl">{f.title}</h2><p className="mt-2 text-lg text-soft">{f.text}</p><p className="mt-3 text-lg"><strong className="font-semibold">Do this:</strong> {f.fix}</p>
          </li>
        ))}
      </ol>
      <Section title="Four early signs" text="If you see one of these in your own idea, stop and fix it first."><Cards items={FAIL_SIGNS} /></Section>
      <section className="mt-14 rounded-2xl bg-paper p-6 lift md:p-9">
        <h2 className="text-4xl [font-stretch:80%]"><Duo>What weak looks like in real ads</Duo></h2>
        <p className="mt-2 text-lg text-soft">These subjects scored low in our research on Facebook ads in India, 23 December 2026. A low score is a warning to test carefully, not proof that nobody can sell it.</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WEAK.map(({ base, evidence }) => <li key={base} className="raised rounded-lg bg-paper p-5"><span className="text-5xl font-bold leading-none text-brand [font-stretch:76%]">{evidence.score}</span><h3 className="mt-2 text-xl first-letter:uppercase">{base}</h3><p className="text-soft">{evidence.lasting} of {evidence.sellers} sellers past 60 days</p></li>)}
        </ul>
        <Link href="/app/ideas" className="btn btn-accent btn-lg mt-7">Check my idea</Link>
      </section>
      <Section title="Tools that help you avoid them" text="All of them are free."><Cards items={FAIL_TOOLS} /></Section>
    </Article>
  );
}
