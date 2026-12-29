import type { Metadata } from "next";
import { Article } from "@/components/Article";
import { Cards, Section } from "@/components/PageParts";
import { GLOSSARY } from "@/lib/library";
import { FAIL_TOOLS } from "@/lib/pagewords";

export const metadata: Metadata = { title: "Glossary: business words made simple", description: "Business and marketing words explained in simple English." };

const WORDS = [...GLOSSARY].sort((a, b) => a[0].localeCompare(b[0])), LETTERS = [...new Set(WORDS.map(w => w[0][0]))];

export default function Glossary() {
  return (
    <Article title="Business words in simple English" intro={`${GLOSSARY.length} words you will meet when you start something new.`} here="/glossary" facts={[[String(GLOSSARY.length), "words explained"], ["1 line", "for each one, or two"], ["Simple", "English, with no exam at the end"], ["Free", "to read and share"]]}>
      <nav aria-label="Letters" className="mb-8 flex flex-wrap gap-2">{LETTERS.map(l => <a key={l} href={`#${l}`} className="grid size-11 place-items-center rounded-full bg-paper pt-1 text-lg font-bold lift hover:bg-tint">{l}</a>)}</nav>
      <dl className="gap-5 md:columns-2 xl:columns-3 2xl:columns-4">
        {WORDS.map(([word, meaning], n) => <div key={word} id={word[0] !== WORDS[n - 1]?.[0][0] ? word[0] : undefined} className="raised mb-7 scroll-mt-40 break-inside-avoid rounded-xl p-5"><dt className="text-2xl font-bold [font-stretch:88%]">{word}</dt><dd className="mt-1 text-lg text-soft">{meaning}</dd></div>)}
      </dl>
      <Section title="See the words at work" text="Each of these uses a few of them with real numbers."><Cards items={FAIL_TOOLS} /></Section>
    </Article>
  );
}
