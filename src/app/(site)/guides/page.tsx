import type { Metadata } from "next";
import { ReadingList } from "@/components/Reading";
import { GUIDES } from "@/lib/content";
import { Cards, Section, StepCards } from "@/components/PageParts";
import { FAIL_TOOLS } from "@/lib/pagewords";

const ORDER = [
  ["Look", "Read the age of the ads in your subject. It takes ten minutes."],
  ["Ask", "Talk to five people with the four questions. Listen for what they paid last time."],
  ["Offer", "Set one price, write one small ad, and show three samples."],
  ["Decide", "Count the paid orders. With five you build, with none you change the offer."],
] as const;

export const metadata: Metadata = { title: "Guides to testing a business idea", description: "Short guides to reading ads, testing ideas and talking to customers." };

export default function Page() {
  return <ReadingList title="Guides" intro="Short, practical reading for before you build." base="/guides" items={GUIDES} facts={[[String(GUIDES.length), "guides"], ["2", "minutes each, or less"], ["₹2,000", "is enough for a first test"], ["5", "paid orders before you build"]]}>
    <Section title="Read them in this order" text="One week is enough to go through all of it with a real idea."><StepCards items={ORDER} /></Section>
    <Section title="Tools that go with them" text="They run in your browser, with no account."><Cards items={FAIL_TOOLS} /></Section>
  </ReadingList>;
}
