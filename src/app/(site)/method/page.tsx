import type { Metadata } from "next";
import { Article } from "@/components/Article";
import { Box, Pair, Section, TodoBox } from "@/components/PageParts";
import { ScoreSpread, STRONG_TOPICS, TOPICS } from "@/components/ScoreSpread";
import research from "@/data/research.json";
import { METHOD_ASK, SCORE_BANDS } from "@/lib/pagewords";
import { scoreParts } from "@/lib/report";

export const metadata: Metadata = { title: "How we score a business idea", description: "How the AI Idea Generator evidence score is counted, from real ads on Facebook and Google, with no AI." };

const PARTS = [
  [40, "Sellers who last", "Different sellers with an ad running for 60 days or more. This counts most, because they had time to see if the ad pays."],
  [25, "Prices in the ads", "Sellers who show a price. It means they expect people to buy, not only to look."],
  [20, "Orders by chat", "Sellers who send people to WhatsApp or Instagram. The work is probably done by hand, so there may be room to do it better."],
  [15, "The oldest ad", "How long the longest ad has run, up to one year."],
] as const;

// The example is on the ideas page too. Its four parts are worked out with the same sum as in lib/engine.ts.
const SAMPLE = research.topics.find(t => t.base === "yoga course")!.evidence, SHARE = scoreParts(SAMPLE);

export default function Method() {
  return (
    <Article title="How we score an idea" intro="Things we can count in real ads on Facebook and Google, added up to 100. AI never decides the score." here="/method">
      <ol className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {PARTS.map(([points, title, text]) => <li key={title} className="raised rounded-xl p-6"><span className="text-6xl font-bold leading-none text-brand [font-stretch:76%]">{points}</span><span className="ml-2 text-soft">points at most</span><h2 className="mt-3 text-2xl">{title}</h2><p className="mt-1 text-lg text-soft">{text}</p></li>)}
      </ol>
      <Section title="Google Search counts too" text="A fresh scan also looks at the ads on Google for your keywords.">
        <Pair wide>
          <Box><p className="text-lg">Ads on Google give up to 20 points. The four parts above then share the other 80, in the same proportions.</p><p className="mt-4 text-lg">Up to 12 points are for how many of your keywords had ads. Up to 8 are for how many different websites paid for them.</p></Box>
          <Box><p className="text-lg">If Google wasn&apos;t read, the four Facebook parts make up all 100. That is the case for our saved research and the quick check, so a fresh scan can give a different number.</p><p className="mt-4 text-lg">An ad blocker can hide Google&apos;s ads. Turn it off for google.com before you scan.</p></Box>
        </Pair>
      </Section>
      <Section title="One score, worked out" text={`This example is from our saved research, so it uses Facebook ads only. The subject "yoga course" got ${SAMPLE.score} of 100. This is where the points came from.`}>
        <Pair wide>
          <Box><ul className="grid gap-6">{SHARE.map(p => <li key={p.name}><p className="flex justify-between gap-4 text-xl font-semibold"><span>{p.name}</span><span className="tabular-nums">{p.got} of {p.max}</span></p><span className="mt-2 block h-4 overflow-hidden rounded-full bg-tint/70"><i className={`block h-full rounded-full ${p.percent >= 50 ? "bar-strong" : "bar-weak"}`} style={{ width: `${Math.max(2, p.percent)}%` }} /></span><p className="mt-1.5 text-lg text-soft">{p.shown}</p></li>)}</ul></Box>
          <Box className="flex flex-col"><p className="text-lg text-soft">Yoga course</p><p className="text-8xl font-bold leading-none text-brand [font-stretch:76%]">{SAMPLE.score}</p><p className="mt-5 text-lg">The numbers are the most each part can give. The first few sellers add the most, and each extra one adds a little less.</p><p className="mt-4 text-lg">So one crowded subject can&apos;t win on size alone, and one very old ad can&apos;t carry a weak subject.</p></Box>
        </Pair>
      </Section>
      <Section title="What your number means" text="Three groups, and what to do in each.">
        <ul className="grid gap-5 md:grid-cols-3">{SCORE_BANDS.map(([range, name, text], n) => <li key={range} className={`rounded-xl p-6 ${n ? "raised" : "bg-sun lift"}`}><p className="text-5xl font-bold leading-none text-brand [font-stretch:76%]">{range}</p><h3 className="mt-3 text-2xl font-bold">{name}</h3><p className="mt-1 text-lg">{text}</p></li>)}</ul>
      </Section>
      <Section title="Most ideas don't score high" text={`Of ${TOPICS} subjects we checked, ${STRONG_TOPICS} reached 50 or more. If yours is low, that is normal. Change the customer or the offer and check again.`}>
        <Pair wide>
          <Box><ScoreSpread /></Box>
          <TodoBox title="What the score can't see" items={["Profit", "Quality", "Businesses that never advertise", "Ads after the first ones Facebook shows for each search", "Google Trends and competitors' prices. We show them beside the score, but they don't change it"]} />
        </Pair>
      </Section>
      <Section title="Questions about the score"><dl className="grid gap-5 md:grid-cols-2">{METHOD_ASK.map(([q, a]) => <div key={q} className="raised rounded-xl p-6"><dt className="text-2xl font-bold leading-tight [font-stretch:88%]">{q}</dt><dd className="mt-2 text-lg text-soft">{a}</dd></div>)}</dl></Section>
    </Article>
  );
}
