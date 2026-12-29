"use client";

import type { Idea } from "@/lib/engine";
import { LifeChart } from "./LifeChart";
import { WebPrices } from "./LiveParts";
import { Card, List, PriceMap } from "./ReportParts";
import { Sellers } from "./Sellers";
import { Tiles } from "./Tiles";

// Competitors counted in the ads, used in the market analysis and in the competitor analysis.
export function RivalsPart({ idea }: { idea: Idea }) {
  const { evidence: e } = idea, prices = (e?.examples ?? []).flatMap(x => x.price ?? []);
  return (
    <>
        {e && e.timeline.length > 0 ? <>
          <Tiles tiles={[
            { name: "Usual starting price", value: e.price ? `₹${e.price}` : "Not shown", note: prices.length > 1 ? `From ₹${Math.min(...prices)} to ₹${Math.max(...prices)}` : "In their ads", icon: "rupee" },
            { name: "Still paying after 60 days", value: `${e.lasting} of ${e.sellers}`, note: "Learn from these first", icon: "people", done: (e.lasting / e.sellers) * 100 },
            { name: "Sell through chat", value: `${e.byHand} of ${e.sellers}`, note: "You can start this way too", icon: "chat", done: (e.byHand / e.sellers) * 100 },
            { name: "Longest ad", value: `${e.oldest} days`, note: `By ${e.timeline[0].name}`, icon: "clock" },
          ]} />
          <Card title="Who has stayed the longest"><LifeChart sellers={e.timeline} /></Card>
          <PriceMap idea={idea} />
          <div className="grid gap-6 md:grid-cols-2">
            {e.examples.map(x => <Card key={x.name} title={x.name}><p>{x.price ? `From ₹${x.price}. ` : ""}Advertising for {x.days} days.</p>{x.text && <blockquote className="mt-3 border-l-4 border-line pl-3 text-soft [overflow-wrap:anywhere]">{x.text}</blockquote>}<a className="mt-3 inline-block font-medium underline" target="_blank" rel="noreferrer" href={`https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=IN&q=${encodeURIComponent(x.name)}&search_type=keyword_unordered`}>See their ads</a></Card>)}
          </div>
        </> : <Card><p>No competitors counted yet. Check the idea first, or look in Facebook&apos;s Ad Library yourself.</p></Card>}
        <WebPrices idea={idea} />
        <Sellers idea={idea} />
        <OnGoogle idea={idea} />
        <Card title="Questions that find a gap"><List empty="" items={["Which kind of customer do all these sellers ignore?", "What do buyers complain about in the comments under their ads?", "What do they take days to do that you could do in an hour?"]} /></Card>
    </>
  );
}

// What the extension read on Google Search and Google Trends.
function OnGoogle({ idea: { check } }: { idea: Idea }) {
  const g = check?.google, rising = check?.trend?.rising ?? [];
  if (!g && !rising.length) return null;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {g && (g.results?.length || g.sites.length > 0) && <Card title="Top results on Google">{g.results?.length ? <ol className="grid list-decimal gap-1.5 pl-5">{g.results.map(r => <li key={r.url}><a href={r.url} target="_blank" rel="noreferrer nofollow" className="underline [overflow-wrap:anywhere]">{r.title}</a></li>)}</ol> : <p>{g.sites.join(", ")}</p>}</Card>}
      {g && g.sellers && <Card title="Paying for ads on Google"><List items={g.sellers.map(s => `${s.site}: ${s.title}`)} empty={g.ads ? "We saw ads, but couldn't read who paid for them." : "We saw no ads for these words."} /></Card>}
      {g?.questions && g.questions.length > 0 && <Card title="Questions people ask"><List items={g.questions} empty="" /></Card>}
      {((g?.related?.length ?? 0) > 0 || rising.length > 0) && <Card title="What else people search"><List items={[...new Set([...rising, ...(g?.related ?? [])])]} empty="" /></Card>}
    </div>
  );
}
