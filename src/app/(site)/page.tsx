import type { Metadata } from "next";
import Link from "next/link";
import { BoxArt } from "@/components/BoxArt";
import { HeroArt } from "@/components/HeroArt";
import { IdeaCards, IdeaPanel, Inside, LearnCards, MindsChart, Pairs, Plans, Proof, Questions, StopGuessing, Top } from "@/components/HomeSections";
import { IdeaInput } from "@/components/IdeaInput";
import { JsonLd } from "@/components/JsonLd";
import { ADS, SELLERS_READ, TOP_SCORE } from "@/components/ScoreSpread";
import { Stars } from "@/components/Stars";
import { StepTabs, type Step } from "@/components/StepTabs";
import { FAQ } from "@/lib/content";
import { ABOUT_SITE, SITE, SITE_NAME } from "@/lib/site";
import checkShot from "../../../public/step-check.webp";
import marketShot from "../../../public/step-market.webp";
import planShot from "../../../public/step-plan.webp";


const HOW: Step[] = [
  { name: "Type your idea", icon: "bulb", short: "In your own words", text: "One line is enough. You can also attach a document, or let AI turn rough notes into a clear idea. No idea yet? Start from one we found in real ads.", links: [["bulb", "Write my idea", "/app/ideas"], ["layers", "See six real ideas", "/examples"]] },
  { name: "Read the ads", icon: "megaphone", short: "Who pays to sell this?", text: "Our Chrome extension reads Facebook and Instagram ads for your words, while you do something else. It notes the sellers, how long each ad has run, and the prices.", picture: marketShot, alt: "Market analysis with the number of sellers, the days each one kept paying for ads, and the usual price", links: [["open", "Get the extension", "/extension"], ["bars", "Read our research", "/blog"]] },
  { name: "Look at Google", icon: "search", short: "Search and Trends", text: "Paid results on Google Search show which words sellers pay for. Google Trends shows whether interest is rising or falling.", links: [["trend", "How we check", "/method"], ["question", "Business words explained", "/glossary"]] },
  { name: "Count the score", icon: "bars", short: "Out of 100, with fixed rules", text: "More sellers, older ads and clear prices raise the score. The same evidence always gives the same number, and you see every part of it.", picture: checkShot, alt: "An idea's report: worth testing, with a score of 79 of 100, 15 sellers and a usual price of ₹399", links: [["shield", "How we score", "/method"], ["warning", "Why ideas fail", "/why-ideas-fail"]] },
  { name: "Get your plan", icon: "file", short: "Market, plan, brand and ads", text: "AI reads the counted numbers and writes the next steps with you: a business plan, a name, a simple look, and the first ads.", picture: planShot, alt: "A business plan with the idea, customer, problem and price", links: [["file", "Business plan template", "/templates/business-plan"], ["calculator", "All calculators", "/tools#calculators"]] },
  { name: "Sell before you build", icon: "wallet", short: "Five paid orders, or stop", text: "Run one small test with real customers. Five paid orders mean you can build it. No orders mean you saved your money.", links: [["wallet", "Test with ₹2,000", "/guides/test-with-2000-rupees"], ["chat", "Interview script", "/templates/interview-script"]] },
];

// The top of the page takes turns between our three places to look, 3 seconds each (.turns in globals.css).
const TURNS = [
  ["Get a business idea", "from real ads", "An ad that has run for months is a clue that something is selling."],
  ["Check your idea", "on Google Search", "Paid results on Google show which words sellers pay for."],
  ["Check your idea", "on Google Trends", "A rising line on Google Trends shows that interest is growing."],
];

export const metadata: Metadata = {
  title: { absolute: `Business idea generator from real ads in India | ${SITE_NAME}` },
  description: "Find a business idea from ads sellers in India keep paying for, or check your own. Type an idea and see how many sellers we found. Free to start.",
};

export default function Home() {
  return (
    // "home" lets the sections below wait until you reach them (globals.css).
    <div className="home">
      <div>
        <section className="full grid items-center gap-x-10 gap-y-6 pb-10 pt-8 lg:grid-cols-[1.15fr_1fr] lg:pt-12">
          <div className="min-w-0">
            <p className="flex w-fit items-center gap-2 rounded-full bg-paper py-1.5 pl-1.5 pr-4 font-medium shadow-[0_2px_10px_rgb(var(--shade)_/_.12)]"><span className="rounded-full bg-cover px-3 pb-0.5 pt-1 font-semibold text-white">New</span><span className="pt-0.5">A full report from real ads</span></p>
            <h1 className="turns mt-5 text-[clamp(2.4rem,4.7vw,5.4rem)] leading-[1.02]">{TURNS.map(([bold, thin], n) => <span key={n} aria-hidden={n > 0} style={{ "--n": n } as React.CSSProperties}>{bold}<br /><em className="duo">{thin}</em></span>)}</h1>
            <p className="mt-5 max-w-[56ch] text-lg text-soft md:text-xl"><span className="turns">{TURNS.map((turn, n) => <span key={n} aria-hidden={n > 0} style={{ "--n": n } as React.CSSProperties}>{turn[2]}</span>)}</span>AI Idea Generator turns these clues into ideas, then helps you test one before you build it.</p>
            <IdeaInput />
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1"><Stars score={TOP_SCORE} /><p className="pt-1"><strong className="font-bold">{ADS.toLocaleString("en-IN")} real ads read</strong> from {SELLERS_READ.toLocaleString("en-IN")} sellers in India. Top idea {TOP_SCORE}/100.</p></div>
          </div>
          <HeroArt />
        </section>
      </div>

      <main>
      <JsonLd data={{ "@graph": [
        { "@type": "Organization", "@id": `${SITE}/#us`, name: SITE_NAME, url: SITE, logo: `${SITE}/logo.png` },
        { "@type": "WebSite", name: SITE_NAME, url: SITE, description: ABOUT_SITE, inLanguage: "en-IN", publisher: { "@id": `${SITE}/#us` } },
        { "@type": "FAQPage", mainEntity: FAQ.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) },
      ] }} />
        <Proof />
        <section id="stop" className="full scroll-mt-20 py-6"><StopGuessing /></section>

        <section id="how" className="full scroll-mt-20 py-14">
          <Top title="Start with the idea check">One score from real ads, next to the plan, the brand and the marketing you need after it.</Top>
          <Inside />
        </section>

        <section id="plans" className="full scroll-mt-20 py-14"><Plans /></section>

        <section id="evidence" className="full scroll-mt-20 py-14">
          <div className="night rounded-[28px] px-5 py-12 md:px-12 md:py-16">
            <Top title="How an idea gets checked" dark>Six steps from a thought to a decision. Open one to see what happens.</Top>
            <StepTabs steps={HOW} />
          </div>
        </section>

        <section id="scores" className="full scroll-mt-20 py-14"><MindsChart /></section>

        <section id="limits" className="full scroll-mt-20 py-14">
          <Top title="What a score can and can't tell you" />
          <Pairs />
          <p className="mt-9 text-center"><Link href="/app/ideas" className="btn btn-main btn-lg">Check my idea</Link></p>
        </section>

        <section id="examples" className="full scroll-mt-20 py-14">
          <Top title="Six ideas sellers keep advertising" tag="From real ads">Each score is counted from Facebook ads in India on 23 December 2026. Open one to see the sellers behind it.</Top>
          <IdeaCards />
        </section>

        <section id="tools" className="full scroll-mt-20 py-14">
          <Top title="Learn and plan for free">No account needed. Everything here works in your browser.</Top>
          <LearnCards />
        </section>

        <section id="start" className="full scroll-mt-20 py-14"><IdeaPanel /></section>
        <section id="questions" className="full scroll-mt-20 py-14"><Questions /></section>

        <section className="full pb-4 pt-14 text-center">
          <Top title="Stop guessing, look at the ads">Find out if people already pay for it, before you spend your own money.</Top>
          <p className="mt-7"><Link href="/app/ideas" className="btn btn-main btn-lg">Check my idea</Link></p>
          <BoxArt className="mt-6" />
        </section>
      </main>
    </div>
  );
}
