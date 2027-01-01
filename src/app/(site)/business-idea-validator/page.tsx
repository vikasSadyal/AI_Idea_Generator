import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/Article";
import { IdeaInput } from "@/components/IdeaInput";
import { JsonLd } from "@/components/JsonLd";
import { Box, Cards, Pair, Section, StepCards, TodoBox, type CardItem } from "@/components/PageParts";
import research from "@/data/research.json";
import { SITE } from "@/lib/site";

const TITLE = "Business idea validator for India", ABOUT = "Check a business idea against real Facebook ads in India. See how many sellers we found for free, then open the full score from ₹99.";
export const metadata: Metadata = { title: TITLE, description: ABOUT };

const STEPS = [
  ["Type your idea", "One line is enough, such as \"wedding invitation videos\". Say what you sell and who it is for."],
  ["See who sells it", "We look for the closest subject in our saved ads and show how many sellers we found. This part is free."],
  ["Open the full result", "With a plan you see the score, the usual price, how long sellers stay, and the risks."],
  ["Test with real buyers", "Try to get five paid orders before you build. A score can't do that part for you."],
] as const;
const SIGNS: CardItem[] = [
  ["people", "Several sellers", "One seller may be guessing. Ten separate sellers are a better clue that people buy."],
  ["clock", "Ads that last", "We count sellers with an ad older than 60 days. They have had time to see if it works."],
  ["rupee", "Clear prices", "Prices in the ads show what buyers are already asked to pay."],
  ["chat", "Orders by chat", "When sellers take orders by hand, a quicker way to buy can be your opening."],
];
const ASK = [
  ["Is the idea validator free?", "The first check is free and shows how many sellers we found. The full score, prices, risks and a fresh scan come with a plan. Plans start at ₹99 for 30 days, paid once."],
  ["Does AI decide the score?", "No. The score is counted from real ads with fixed rules, so the same evidence always gives the same number."],
  ["What is a good score?", "50 or more out of 100 means the idea is worth a small test. It is a sign of demand, not proof of profit."],
  ["What if you find no sellers?", "It can mean that nobody sells it, that it is sold in other ways, or that we haven't researched it yet. Speak to ten possible buyers before you decide."],
] as const;
// Real subjects from our research, strong and weak.
const SAMPLES = ["class 10 board exam", "wedding invitation video", "yoga course", "excel templates", "whatsapp chatbot", "resume template"].flatMap(base => research.topics.filter(t => t.base === base));

export default function Validator() {
  return (
    <Article title={TITLE} intro="Find out if sellers in India already pay to advertise your idea, before you spend your own money." here="/business-idea-validator">
      <JsonLd data={{ "@graph": [
        { "@type": "WebPage", name: TITLE, description: ABOUT, url: `${SITE}/business-idea-validator`, inLanguage: "en-IN" },
        { "@type": "FAQPage", mainEntity: ASK.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) },
      ] }} />
      <section className="grid gap-x-14 gap-y-2 lg:grid-cols-[1fr_1.25fr] lg:items-center">
        <div><h2 className="text-4xl [font-stretch:80%] md:text-5xl">Check your idea now</h2><p className="mt-3 text-lg text-soft">Type it in your own words. You see the number of sellers for free.</p></div>
        <IdeaInput />
      </section>
      <Section title="How to validate a business idea" text="Four steps, from a thought to a paid order."><StepCards items={STEPS} /></Section>
      <Section title="What we look for" text={<>Four signs in the ads make the score. <Link href="/method" className="font-semibold text-ink underline">See how we score</Link></>}><Cards items={SIGNS} /></Section>
      <Section title="Ideas we have already checked" text="From Facebook ads in India on 23 December 2026. 50 or more is worth a test.">
        <Pair wide>
          <Box className="overflow-x-auto"><table className="table text-lg!"><thead><tr><th>Idea</th><th className="num">Score</th><th className="num">Sellers</th><th className="num">Past 60 days</th></tr></thead><tbody>{SAMPLES.map(({ base, evidence }) => <tr key={base}><td className="first-letter:uppercase">{base.replace("whatsapp", "WhatsApp").replace("excel", "Excel")}</td><td className="num font-semibold">{evidence.score}</td><td className="num">{evidence.sellers}</td><td className="num">{evidence.lasting}</td></tr>)}</tbody></table></Box>
          <TodoBox title="Before you build" items={["Speak to five people who have the problem", "Show three samples with the price", "Stop if ₹2,000 of ads brings no paid order"]}><Link href="/guides/test-with-2000-rupees" className="btn btn-main btn-lg w-full">Plan a ₹2,000 test</Link></TodoBox>
        </Pair>
      </Section>
      <Section title="Questions and answers"><dl className="grid gap-5 md:grid-cols-2">{ASK.map(([q, a]) => <div key={q} className="raised rounded-xl p-6"><dt className="text-2xl font-bold leading-tight [font-stretch:88%]">{q}</dt><dd className="mt-2 text-lg text-soft">{a}</dd></div>)}</dl></Section>
    </Article>
  );
}
