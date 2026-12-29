import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/Article";
import { ExtensionStatus } from "@/components/ExtensionStatus";
import { Cards, Pair, Section, StepCards, TodoBox } from "@/components/PageParts";
import { EXT_FILE } from "@/lib/setup";
import { EXT_ASK, EXT_READS } from "@/lib/pagewords";

export const metadata: Metadata = { title: "Chrome extension that reads the ads", description: "Scan fresh Facebook ads, Google Search and Google Trends for your idea with our Chrome extension. See how to add it and how it works." };

const STEPS = [
  ["Add it to Chrome", "Download the file and unzip it. Open chrome://extensions, turn on Developer mode, press Load unpacked, and choose the unzipped folder."],
  ["Type your idea here", "Open the idea in your workspace and press Scan now."],
  ["Let it read", "AI turns your idea into 10 keywords. Facebook's Ad Library, Google Search and Google Trends open in background tabs for a few minutes, then close by themselves. It also reads prices on the top competitors' websites."],
  ["Deal with any pauses", "If a site asks you to log in or prove you're human, the scan pauses. Finish that step yourself and it continues, or close that tab to skip it."],
  ["See the result", "The score, sellers, trend and competitors appear on your idea. AI writing uses all of it too."],
  ["Check many keywords at once", "In your dashboard, open Idea generator and paste your list under Scan many keywords. The best ones become ideas by themselves."],
] as const;

export default function Extension() {
  return (
    <Article title="The extension that collects the ads" intro="It is not in the Chrome Web Store yet, so for now you download it here and add it yourself. It needs Chrome on a computer; on a phone, use Quick check instead." facts={[["4", "sources read in one scan"], ["1 minute", "for one idea, about"], ["Your own", "browser does the reading"], ["Many", "keywords in one go, if you like"]]}>
      <a href={EXT_FILE} download className="btn btn-main btn-lg mb-5">Download the extension</a>
      <ExtensionStatus />
      <StepCards items={STEPS} />
      <Section title="What it reads" text="Only pages that anyone can open. It works in background tabs, and you can open them to watch."><Cards items={EXT_READS} /></Section>
      <Section title="Good to know">
        <Pair wide>
          <dl className="grid gap-5 md:grid-cols-2">{EXT_ASK.map(([q, a]) => <div key={q} className="raised rounded-xl p-6"><dt className="text-2xl font-bold leading-tight [font-stretch:88%]">{q}</dt><dd className="mt-2 text-lg text-soft">{a}</dd></div>)}</dl>
          <TodoBox title="Please use it gently" items={["Facebook and Google may limit automated checking, and it can go against their terms", "Keep the waiting times as they are", "Use it for your own research, not to collect data for others", "Solve any human check yourself"]}><Link href="/app/ideas" className="btn btn-main btn-lg w-full">Check an idea</Link></TodoBox>
        </Pair>
      </Section>
    </Article>
  );
}
