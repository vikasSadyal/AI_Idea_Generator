import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { Box, Cards, Pair, Section, StepCards } from "@/components/PageParts";
import { ScoreSpread, STRONG_TOPICS, TOPICS } from "@/components/ScoreSpread";
import { ABOUT } from "@/lib/legal";
import { ABOUT_DO, ABOUT_DONT } from "@/lib/pagewords";

export const metadata: Metadata = { title: ABOUT.title, description: `${ABOUT.intro} See how we work, what we don't do, and what our research found.` };

const STEPS = [
  ["Type an idea", "A few words are enough, such as \"tiffin service for students\"."],
  ["See the sellers", "We show who already pays for ads, for how long, and at what price."],
  ["Read the risks", "The report names the weakest part and what to do about it."],
  ["Test with real people", "You write down talks, ad money and paid orders. Five paid orders mean build."],
] as const;

export default function Page() {
  return (
    <DocPage doc={ABOUT}>
      <Section title="How we work" text="Four habits that keep the numbers honest."><Cards items={ABOUT_DO} /></Section>
      <Section title="From an idea to a decision" text="This is what happens when you use the website."><StepCards items={STEPS} /></Section>
      <Section title="What we found so far" text={`Of ${TOPICS} subjects we checked, ${STRONG_TOPICS} reached 50 or more. Most ideas need a change before they are worth your money.`}>
        <Pair wide>
          <Box><ScoreSpread /></Box>
          <Box className="grid content-center gap-5 text-lg"><h3 className="text-3xl">Why this matters</h3><p>If most ideas don&apos;t pass, then finding that out early is worth more than any business plan.</p><p>A weak result isn&apos;t the end. You can change the customer, the offer or the price, and check again.</p><p>And a strong result isn&apos;t a promise. It only tells you where to start testing.</p></Box>
        </Pair>
      </Section>
      <Section title="What we don't do" text="You should know this before you trust a website with an idea."><Cards items={ABOUT_DONT} /></Section>
    </DocPage>
  );
}
