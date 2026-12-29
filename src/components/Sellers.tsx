"use client";

import { useState } from "react";
import { poolOf, type Idea } from "@/lib/engine";
import { markSeller } from "@/lib/store";
import { track } from "@/lib/track";
import { Card } from "./ReportParts";

const FEW = 6;

// Every seller a fresh scan counted. Facebook also finds ads that only share a word with the idea, so the person can take those out.
export function Sellers({ idea }: { idea: Idea }) {
  const [all, setAll] = useState(false), { evidence: e, check, notRivals = [] } = idea;
  if (!e || check?.kind === "saved") return null;
  const pool = poolOf(e);
  if (!pool) return e.sellers > 0 ? <Card title="Sellers we counted"><p>This scan is from before we kept every seller. Scan again, and you can take out the ones that don&apos;t compete with you.</p></Card> : null;
  if (!pool.length) return null;
  const sellers = [...pool].sort((a, b) => b.days - a.days), out = sellers.filter(s => notRivals.includes(s.name)).length;
  const wrong = (idea.deep?.others ?? []).filter(name => !notRivals.includes(name) && sellers.some(s => s.name === name));
  return (
    <Card title="Sellers we counted">
      <p className="max-w-[72ch]">Some ads only share a word with your idea. Take those sellers out, and the score is counted again without them.</p>
      <p aria-live="polite" className="mt-2 font-semibold text-brand">{e.sellers ? `Score now: ${e.score} of 100, from ${e.sellers} ${e.sellers === 1 ? "seller" : "sellers"}.` : "No sellers left, so there is no score."}{out > 0 && ` ${out} taken out.`}</p>
      {wrong.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl bg-butter px-4 py-3"><p className="min-w-0 flex-1 basis-72 pt-1 leading-snug"><strong className="font-semibold">AI thinks {wrong.length === 1 ? "this one doesn't" : `these ${wrong.length} don't`} compete with you: </strong>{wrong.join(", ")}.</p><button className="btn btn-main" onClick={() => { track("seller", "out by AI"); for (const name of wrong) markSeller(idea.id, name, true); }}>{wrong.length === 1 ? "Take it out" : `Take out all ${wrong.length}`}</button></div>}
      <ul className="mt-3 grid gap-2.5">{sellers.slice(0, all ? undefined : FEW).map(s => {
        const gone = notRivals.includes(s.name);
        return (
          <li key={s.name} className={`flex items-center justify-between gap-x-5 gap-y-2 rounded-xl px-4 py-3 max-sm:flex-col max-sm:items-start ${gone ? "bg-butter" : "bg-tint/40"}`}>
            <div className="min-w-0 leading-snug">
              <p className="[overflow-wrap:anywhere]"><strong className={`font-semibold ${gone ? "line-through" : ""}`}>{s.name}</strong>, {s.days} days{s.price ? `, from ₹${s.price}` : ""}{gone && ". Not counted."}</p>
              {s.text && <p className="line-clamp-2 text-base [overflow-wrap:anywhere]">{s.text}</p>}
            </div>
            <button className="btn shrink-0 whitespace-nowrap" aria-label={gone ? `Put ${s.name} back` : `${s.name} is not a competitor`} onClick={() => { track("seller", gone ? "back" : "out"); markSeller(idea.id, s.name, !gone); }}>{gone ? "Put back" : "Not a competitor"}</button>
          </li>
        );
      })}</ul>
      {sellers.length > FEW && <button className="btn mt-3" onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${sellers.length} sellers`}</button>}
    </Card>
  );
}
