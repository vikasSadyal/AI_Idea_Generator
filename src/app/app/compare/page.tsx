"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PlanGate } from "@/components/Unlock";
import { ScoreDial } from "@/components/DashCharts";
import { STRONG, type Idea } from "@/lib/engine";
import { moneyPlan, priceOf, risksWithFixes, rupees, short, marketSize, signalFor, stages } from "@/lib/report";
import { openIdea, sortIdeas, useStore } from "@/lib/store";
import { pathOf } from "@/lib/tools";

// Each row: its name, the text for one idea, and a number when a higher one is better.
const ROWS: [string, (i: Idea) => string, ((i: Idea) => number | null)?][] = [
  ["Score", i => (i.evidence?.sellers ? `${i.evidence.score} of 100` : "No score"), i => (i.evidence?.sellers ? i.evidence.score : null)],
  ["Signal", i => signalFor(i).word], ["Sellers seen", i => String(i.evidence?.sellers ?? "–")],
  ["Advertising 60 days or more", i => String(i.evidence?.lasting ?? "–"), i => i.evidence?.lasting ?? null],
  ["Usual price", i => (i.evidence?.price ? `₹${i.evidence.price}` : "Not shown")], ["Your price", i => (priceOf(i) ? rupees(priceOf(i)) : "Not set")],
  ["Searches in a year", i => { const n = i.check?.trend?.yearChange; return n == null ? "Not known" : `${n > 0 ? "+" : ""}${n}%`; }, i => i.check?.trend?.yearChange ?? null],
  ["Market you could win", i => { const m = marketSize(i); return m ? short(m.share) : "Not filled in"; }, i => marketSize(i)?.share ?? null],
  ["Kept from each customer", i => { const m = moneyPlan(i); return m ? rupees(m.each) : "Not filled in"; }, i => moneyPlan(i)?.each ?? null],
  ["Paid orders", i => `${i.paid} of 5`, i => i.paid], ["Biggest risk", i => risksWithFixes(i)[0]?.risk ?? "Not known"], ["Steps done", i => `${stages(i).filter(s => s.done).length} of 6`],
];

export default function Page() { return <PlanGate><Compare /></PlanGate>; }
function Compare() {
  const { ready, workspace } = useStore(), router = useRouter();
  const all = sortIdeas(workspace.ideas).filter(i => i.status !== "Dropped");
  const [picked, setPicked] = useState<(string | undefined)[]>([]);
  const ids = [0, 1, 2].map(n => picked[n] ?? all[n]?.id ?? ""), ideas = ids.map(id => workspace.ideas[id]);
  const chosen = ideas.filter(Boolean);
  const best = chosen.length > 1 && new Set(chosen.map(i => i.id)).size > 1 ? chosen.filter(i => i.evidence?.sellers).sort((a, b) => b.evidence!.score - a.evidence!.score) : [];
  const lead = best.length > 1 && best[0].evidence!.score > best[1].evidence!.score ? best[0].id : best.length === 1 ? best[0].id : "", lit = (n: number) => (lead && ids[n] === lead ? "bg-cream" : "");
  if (ready && all.length < 2) return <p className="rounded-2xl bg-paper p-5 lift-sm">You need two ideas to compare. <Link href="/app/ideas" onClick={() => openIdea(null)} className="font-medium underline">Check another idea</Link>.</p>;
  return (
    <>
      {best.length > 1 && <p className="mb-3 rounded-2xl bg-sun px-5 pb-2.5 pt-3.5 text-lg font-semibold lift-sm">{best[0].evidence!.score === best[1].evidence!.score ? "The best two have the same score. Test the one you can sell first." : `${best[0].title} has the strongest evidence${best[0].evidence!.score >= STRONG ? ". Test it first." : ", but its score is still weak."}`}</p>}
      <div className="relative overflow-x-auto rounded-2xl bg-paper p-2 lift-sm">
        <table className="table min-w-[680px] table-fixed [&_th]:bg-paper">
          <thead><tr><th className="w-44">What</th>{ids.map((id, n) => <th key={n} className={`whitespace-normal! rounded-t-xl align-bottom! ${lit(n)}`} style={lit(n) ? { background: "var(--color-cream)" } : undefined}>{lead && <span className={`mb-1 block font-semibold ${lit(n) ? "text-brand" : "invisible"}`} aria-hidden={!lit(n)}>Best so far</span>}{ideas[n] && <span className="mb-3 block text-ink"><ScoreDial score={ideas[n].evidence?.sellers ? ideas[n].evidence.score : null} small /></span>}<select aria-label={`Idea ${n + 1}`} className="field w-full" value={id} onChange={e => setPicked([0, 1, 2].map(k => (k === n ? e.target.value : picked[k])))}><option value="">{ids[n] ? "None" : "Add an idea"}</option>{all.map(i => <option key={i.id} value={i.id}>{i.title}</option>)}</select></th>)}</tr></thead>
          <tbody>
            {ROWS.map(([name, text, number]) => { const values = ideas.map(i => (i && number ? number(i) : null)), known = values.filter(v => v != null), top = known.length > 1 && new Set(known).size > 1 ? Math.max(...known) : null; return (
              <tr key={name}><td className="font-semibold">{name}</td>{ideas.map((i, n) => <td key={n} className={lit(n)}>{i && <span className={top != null && values[n] === top ? "rounded-md bg-accent px-2 pb-0.5 pt-1.5 font-bold" : ""}>{text(i)}</span>}</td>)}</tr>); })}
            <tr><td />{ideas.map((i, n) => <td key={n} className={`rounded-b-xl ${lit(n)}`}>{i && <button className={lit(n) ? "btn btn-main" : "btn"} onClick={() => { openIdea(i.id); router.push(pathOf("check", "", i.id)); }}>Open report</button>}</td>)}</tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
