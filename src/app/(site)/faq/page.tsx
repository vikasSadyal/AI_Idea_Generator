import { Duo } from "@/components/Duo";
import type { Metadata } from "next";
import { Article } from "@/components/Article";
import { JsonLd } from "@/components/JsonLd";
import { FAQ } from "@/lib/content";
import { MORE_FAQ } from "@/lib/pagewords";

export const metadata: Metadata = { title: "Questions and answers", description: "What it costs, where your work is saved, whether it uses AI, and how the evidence score for a business idea works." };

const GROUPS = [{ group: "Asked most", list: FAQ as readonly (readonly [string, string])[] }, ...MORE_FAQ], ALL = GROUPS.flatMap(g => g.list);

export default function Faq() {
  return (
    <Article title="Questions and answers" intro="Cost, privacy, AI and how the score works." here="/faq" facts={[[String(ALL.length), "questions answered"], ["₹99", "for the first plan"], ["50", "or more is a good score"], ["7 days", "to ask for your money back"]]}>
      <JsonLd data={{ "@type": "FAQPage", mainEntity: ALL.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) }} />
      <nav aria-label="Groups" className="mb-10 flex flex-wrap gap-2">{GROUPS.map(g => <a key={g.group} href={`#${g.group.toLowerCase().replaceAll(" ", "-")}`} className="btn">{g.group}</a>)}</nav>
      <div className="grid gap-12">
        {GROUPS.map(g => (
          <section key={g.group} id={g.group.toLowerCase().replaceAll(" ", "-")} className="scroll-mt-36">
            <h2 className="mb-6 text-4xl [font-stretch:80%]"><Duo>{g.group}</Duo></h2>
            <dl className="grid gap-5 md:grid-cols-3">{g.list.map(([q, a]) => <div key={q} className="raised rounded-xl p-6"><dt className="text-2xl font-bold leading-tight [font-stretch:88%]">{q}</dt><dd className="mt-2 text-lg text-soft">{a}</dd></div>)}</dl>
          </section>
        ))}
      </div>
    </Article>
  );
}
