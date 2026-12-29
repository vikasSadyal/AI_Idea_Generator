"use client";

import { makeIdea, STRONG, type Idea } from "@/lib/engine";
import { searchWords } from "@/lib/checks";
import { goodSigns, marketSize, priceOf, risksWithFixes, rupees, short } from "@/lib/report";
import { Changes } from "./Changes";
import { AdBars } from "./DashCharts";
import { Icon } from "./Icon";
import { RivalsPart } from "./RivalsPart";
import { Card, Hunt, Later, List, Part, Parts, Sizer } from "./ReportParts";
import { Tiles } from "./Tiles";

const PARTS = [
  { id: "m-market", name: "Market", icon: "globe" }, { id: "m-people", name: "Audience", icon: "people" }, { id: "m-rivals", name: "Competitors", icon: "scale" },
  { id: "m-plan", name: "Strategy", icon: "megaphone" }, { id: "m-risks", name: "Risks", icon: "warning" }, { id: "m-sources", name: "Sources", icon: "book" },
];
const MODELS = [
  ["Pay once", "The easiest to test. Good for files, courses and gifts.", "You need new buyers every month."],
  ["Pay every month", "Money comes in again and again. Good for tools and classes.", "People stop when they stop using it."],
  ["Pay for a service", "You can start today, by hand, at a higher price.", "It takes your time for every order."],
];
const SPLIT = [["Facebook or Instagram ad", 60], ["A sample or first version", 20], ["Kept for a second try", 20]] as const;

// Step 2. The same rule as the first report: counted, typed by the person, or left out.
export function MarketReport({ idea }: { idea: Idea }) {
  const { evidence: e, check } = idea, size = marketSize(idea), good = goodSigns(idea), risks = risksWithFixes(idea);
  const others = [1, 2].map(n => makeIdea(idea.base, e, idea.angle + n)), change = check?.trend?.yearChange;
  const words = searchWords(check?.kind === "saved" && check.found ? check.words : idea.base), q = encodeURIComponent(words);
  const day = check && new Date(check.at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  return (
    <>
      <Tiles tiles={[
        { name: "Sellers seen", value: e?.sellers ?? "–", note: e?.sellers ? "They advertise this on Facebook" : "Check the idea to count them", icon: "people" },
        { name: "Still paying after 60 days", value: e?.sellers ? `${e.lasting} of ${e.sellers}` : "–", note: "The best sign that buyers exist", icon: "clock", done: e?.sellers ? (e.lasting / e.sellers) * 100 : undefined },
        { name: "Usual price", value: e?.price ? `₹${e.price}` : "–", note: priceOf(idea) ? `Your price is ${rupees(priceOf(idea))}` : "You haven't set a price", icon: "rupee" },
        { name: "You could win in a year", value: size ? short(size.share) : "–", note: size ? `${size.customers.toLocaleString("en-IN")} customers` : "Fill in the four boxes below", icon: "pie" },
      ]} />
      <div className="grid gap-3 lg:grid-cols-3">
        <section className="min-w-0 rounded-2xl bg-paper p-5 lift-sm lg:col-span-2">
          {e && e.timeline.length > 0 ? <AdBars sellers={e.timeline} /> : <><h2 className="text-xl">Days each seller has kept paying for ads</h2><p className="mt-2 text-soft">The bars show here after sellers are counted.</p></>}
        </section>
        <section className="grid min-w-0 gap-2 rounded-2xl bg-paper p-3 lift-sm">
          <div className="tile rounded-xl px-4 pb-2 pt-3"><h2 className="flex items-center gap-2 text-xl"><Icon name="tick" className="mb-1 size-5 text-brand" />Best sign</h2><p className="mt-1">{good[0] ?? "None yet. Check the idea, or talk to customers."}</p></div>
          <div className="rounded-xl bg-tint/50 px-4 pb-2 pt-3"><h2 className="flex items-center gap-2 text-xl"><Icon name="warning" className="mb-1 size-5 text-brand" />Biggest risk</h2><p className="mt-1">{risks[0]?.risk ?? "Not known until the idea is checked."}</p></div>
        </section>
      </div>
      <Parts tool="market" parts={PARTS}>

      <Part id="m-market" icon="globe" title="Market" text="How big it is, and whether interest is growing.">
        <Sizer idea={idea} />
        <Changes idea={idea} />
        <div className="grid gap-6 md:grid-cols-2">
          <Card title="Is interest growing?"><p>{change != null ? `Google searches for "${check!.trend?.words ?? check!.words}" changed ${change > 0 ? "+" : ""}${change}% in a year.` : check?.trend ? "Google Trends has no yearly change to show for these words." : "A scan with the Chrome extension on a computer shows this."}</p><a className="mt-3 inline-block font-medium underline" href={`https://trends.google.com/trends/explore?geo=IN&q=${q}`} target="_blank" rel="noreferrer">Open Google Trends</a></Card>
          <Card title="Do sellers stay?"><p>{e?.sellers ? `${e.lasting} of ${e.sellers} sellers kept an ad running for 60 days or more. ${e.score >= STRONG ? "That is a good sign that buyers exist." : "That is not many, so be careful."}` : "No sellers counted yet."}</p></Card>
        </div>
      </Part>

      <Part id="m-people" icon="people" title="Audience" text="Who buys, what bothers them, and who else could buy.">
        <div className="grid gap-6 md:grid-cols-3">
          {[idea, ...others].map((x, n) => <Card key={n} title={n ? `Or: ${x.customer}` : x.customer || "Your customer"}><p className="font-medium">Their problem</p><p className="text-soft">{x.problem || "Not written yet. Use Edit idea to add it."}</p><p className="mt-3 font-medium">What they get</p><p className="text-soft">{x.offer}</p></Card>)}
        </div>
        <Hunt idea={idea} />
      </Part>

      <Part id="m-rivals" icon="scale" title="Competitors" text="Sellers whose Facebook ads we read, longest running first."><RivalsPart idea={idea} /></Part>

      <Part id="m-plan" icon="megaphone" title="Strategy" text="How to get the first buyers with little money. These are our rules of thumb, not promises.">
        <div className="grid gap-6 md:grid-cols-3">
          {[["First 30 days", ["Talk to 15 people", "Run one ad for ₹2,000", "Get 5 paid orders"]], ["Days 31 to 60", ["Deliver those orders by hand", "Ask each buyer for one friend", "Fix the most common complaint"]], ["Days 61 to 90", ["Build only what buyers asked for", "Raise the ad money slowly", "Scan the market again"]]].map(([name, items]) => <Card key={name as string} title={name as string}><List items={items as string[]} empty="" /></Card>)}
        </div>
        <Card title="Where a ₹2,000 test can go"><ul className="grid gap-3">{SPLIT.map(([name, part]) => <li key={name}><span className="flex justify-between gap-3"><span>{name}</span><strong>{rupees(2000 * part / 100)}</strong></span><span className="mt-0.5 block h-3 rounded-full bg-tint"><span className="block h-full rounded-full bg-cover" style={{ width: `${part}%` }} /></span></li>)}</ul></Card>
        <div className="grid gap-6 md:grid-cols-2">
          <Card title="Go on if"><List empty="" items={["5 people have paid", priceOf(idea) ? `The ad cost for each order is well below ${rupees(priceOf(idea))}` : "The ad cost for each order is well below your price"]} /></Card>
          <Card title="Stop if"><List empty="" items={["₹2,000 is spent and nobody paid", "15 conversations and nobody paid"]} /></Card>
        </div>
        <div className="grid gap-6 md:grid-cols-3">{MODELS.map(([name, plus, minus]) => <Card key={name} title={name}><p>{plus}</p><p className="mt-2 text-soft">Watch out: {minus.toLowerCase()}</p></Card>)}</div>
      </Part>

      <Part id="m-risks" icon="warning" title="Risks" text="What could stop this, and a first step for each.">
        {risks.length ? <div className="grid gap-6 md:grid-cols-2">{risks.map(r => <Card key={r.risk}><p className="font-semibold">{r.risk}</p><p className="mt-2 text-soft">{r.fix}</p></Card>)}</div> : <Card><p>Check the idea to see its risks.</p></Card>}
        <Card title="Rules to look up"><List empty="" items={["Food: FSSAI registration", "Selling online: GST rules for your sales", "Health, money or children: extra rules apply, so ask an expert", "Using someone else's design, music or brand: get permission"]} /></Card>
      </Part>

      <Part id="m-sources" icon="book" title="Sources" text="Open these and check the numbers yourself.">
        <Card>
          <p>{check?.found ? `${check.kind === "live" ? "Scanned" : "From our saved research on"} "${check.words}", ${day}.` : "No evidence is saved for this idea yet."}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a className="btn" target="_blank" rel="noreferrer" href={`https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=IN&q=${q}&search_type=keyword_unordered`}>Facebook Ad Library</a>
            <a className="btn" target="_blank" rel="noreferrer" href={`https://www.google.com/search?gl=in&q=${q}`}>Google Search</a>
            <a className="btn" target="_blank" rel="noreferrer" href={`https://trends.google.com/trends/explore?geo=IN&q=${q}`}>Google Trends</a>
          </div>
        </Card>
        <Later>Coming later: market growth by region, competitor funding and visitors, reviews and Reddit threads. They need data sources we haven&apos;t connected, so we don&apos;t show guesses.</Later>
      </Part>
      </Parts>
    </>
  );
}
