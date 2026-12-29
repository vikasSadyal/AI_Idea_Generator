import type { Metadata } from "next";
import { ReadingList } from "@/components/Reading";
import { POSTS } from "@/lib/content";
import Link from "next/link";
import { Box, Pair, Section, TodoBox } from "@/components/PageParts";
import { ScoreSpread, STRONG_TOPICS, TOPICS } from "@/components/ScoreSpread";

export const metadata: Metadata = { title: "Blog: what real ads in India show", description: "Findings from real Facebook ads in India, and what they mean for new ideas." };

export default function Page() {
  return <ReadingList title="Blog" intro="What we find when we look closely at real ads." base="/blog" items={POSTS}>
    <Section title="The numbers behind the articles" text={`Everything here comes from one look at Facebook ads in India on 23 December 2026. Of ${TOPICS} subjects, ${STRONG_TOPICS} scored 50 or more.`}>
      <Pair wide>
        <Box><ScoreSpread /></Box>
        <TodoBox title="How to read our numbers" items={["We only see ads that are still running", "We save the first results for each search, not all of them", "A seller with fifty ads counts once", "A long-running ad is a good sign, not proof of profit"]}><Link href="/method" className="btn btn-main btn-lg w-full">See how we score</Link></TodoBox>
      </Pair>
    </Section>
  </ReadingList>;
}
