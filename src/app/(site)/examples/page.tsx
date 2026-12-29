import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/Article";
import { Cards, Section } from "@/components/PageParts";
import { EXAMPLES } from "@/lib/content";
import { COMPARE_READS } from "@/lib/pagewords";

export const metadata: Metadata = { title: "Six business ideas with scores", description: "Six business ideas scored from real Facebook ads in India." };

export default function Examples() {
  return (
    <Article title="Six ideas from real ads" intro="Made from Facebook ads running in India on 23 December 2026. Scores show signs of demand, not proof of profit." here="/examples" facts={[["6", "ideas with their numbers"], [String(EXAMPLES.reduce((n, e) => n + e.sellers, 0)), "sellers behind them"], ["₹49 to ₹599", "usual starting prices"], [`${Math.max(...EXAMPLES.map(e => e.oldest))} days`, "the oldest ad among them"]]}>
      <ol className="grid gap-6 xl:grid-cols-2">
        {EXAMPLES.map(e => (
          <li key={e.id} id={e.id} className="raised grid scroll-mt-44 gap-6 rounded-xl p-6 md:grid-cols-[130px_1fr] md:p-8 target:outline-4 target:outline-bright">
            <div><span className="text-7xl font-bold leading-none text-brand [font-stretch:76%]">{e.score}</span><span className="block text-soft">evidence of 100</span></div>
            <div>
              <h2 className="text-3xl">{e.title}</h2>
              <p className="mt-2 text-lg">{e.offer}</p>
              <div className="mt-4 h-3.5 overflow-hidden rounded-full bg-tint" aria-hidden="true"><div className="bar-strong h-full rounded-full" style={{ width: `${(e.lasting / e.sellers) * 100}%` }} /></div>
              <p className="mt-2 text-soft">{e.lasting} of {e.sellers} sellers have ads older than 60 days. The oldest has run {e.oldest} days. Typical starting price ₹{e.price}.</p>
              <p className="mt-3"><strong className="font-semibold">First step:</strong> {e.first}</p>
            </div>
          </li>
        ))}
      </ol>
      <Section title="Side by side" text="The same six ideas in one table.">
        <div tabIndex={0} role="region" aria-label="The six ideas" className="overflow-x-auto rounded-xl bg-paper p-3 lift"><table className="table min-w-[760px] text-lg! [&_th]:bg-paper"><thead><tr><th>Idea</th><th className="num">Score</th><th className="num">Sellers</th><th className="num">Past 60 days</th><th className="num">Oldest ad</th><th className="num">Usual price</th></tr></thead><tbody>{EXAMPLES.map((e, n) => <tr key={e.id} className={n ? "" : "bg-cream"}><td className="font-semibold"><a href={`#${e.id}`} className="underline">{e.title}</a></td><td className="num font-bold">{e.score}</td><td className="num">{e.sellers}</td><td className="num">{e.lasting}</td><td className="num">{e.oldest} days</td><td className="num">₹{e.price}</td></tr>)}</tbody></table></div>
      </Section>
      <Section title="How to read them" text={<>Then <Link href="/guides/test-with-2000-rupees" className="font-semibold text-ink underline">test one with ₹2,000</Link> or <Link href="/app/ideas" className="font-semibold text-ink underline">add your own idea</Link>.</>}><Cards items={COMPARE_READS} /></Section>
    </Article>
  );
}
