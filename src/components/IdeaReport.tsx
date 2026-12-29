"use client";

import { useEffect, useRef } from "react";
import type { Idea } from "@/lib/engine";
import { ANSWERS, answers, signalFor } from "@/lib/report";
import { reportParts } from "@/lib/reporttext";
import { Gauge } from "./ReportVisuals";

const LOOK: Record<string, string> = { "Good signs": "bg-[#f1eaff]", Risks: "bg-[#e4deff]" };
const SKIP = ["Result"]; // already in the dark card at the top

// The whole report on paper. Only seen when printing or saving as PDF, and it has the same parts as the copied text.
export function IdeaReport({ idea }: { idea: Idea }) {
  const signal = signalFor(idea), e = idea.evidence, page = useRef<HTMLElement>(null);
  // The report is always one page: as wide as A4, and longer when there is more to say. A printer shrinks it to its paper.
  useEffect(() => {
    let size: HTMLStyleElement | null = null;
    const before = () => {
      const el = page.current;
      if (!el) return;
      size?.remove(); // Ctrl+P twice
      el.style.cssText = "display:block;position:absolute;visibility:hidden;left:0;top:0;width:190mm";
      const mm = Math.max(297, Math.ceil((el.offsetHeight * 25.4) / 96 * 1.02) + 26);
      el.style.cssText = "";
      size = document.createElement("style");
      size.textContent = `@page { size: 210mm ${mm}mm; }`;
      document.head.append(size);
    };
    const after = () => { size?.remove(); size = null; };
    addEventListener("beforeprint", before); addEventListener("afterprint", after);
    return () => { removeEventListener("beforeprint", before); removeEventListener("afterprint", after); after(); };
  }, []);
  return (
    <article ref={page} className="report hidden print:block">
      <header className="flex items-center gap-6 rounded-2xl bg-night px-6 py-5 text-white">
        <div className="min-w-0 flex-1">
          <p>AI Idea Generator report, {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
          <p className="mt-1 text-2xl font-bold leading-tight [overflow-wrap:anywhere]">{idea.title || "Untitled idea"}</p>
          <p className="mt-3 text-xl font-bold leading-tight text-accent">{ANSWERS[signal.word] ?? signal.word}</p>
          <p>{signal.line}</p><p>Next: {signal.next}</p>
        </div>
        <Gauge dark label="Score" score={e?.sellers ? e.score : null} className="w-36 shrink-0" />
        <p className="shrink-0 leading-none">{e?.sellers ? <><strong className="block text-4xl font-bold">{e.score}</strong>of 100</> : "No score yet"}</p>
      </header>
      <dl className="mt-2.5 grid grid-cols-4 gap-2.5">{answers(idea).map(([ask, answer, why], n) => <div key={ask} className={`rounded-xl px-3 pb-2 pt-3 ${n ? "bg-[#f6f1ff]" : "bg-accent"}`}><dt className="font-semibold leading-tight">{ask}</dt><dd><strong className="my-1 block text-lg font-bold leading-tight">{answer}</strong>{why}</dd></div>)}</dl>
      <div className="mt-2.5 columns-2 gap-2.5">{reportParts(idea).filter(([name]) => !SKIP.includes(name)).map(([name, text]) => (
        <section key={name} className={`mb-2.5 rounded-xl box-decoration-clone px-3.5 pb-2 pt-3 ${LOOK[name] ?? "shadow-[inset_0_0_0_1px_#dccbff]"}`}>
          <h2 className="mb-1 text-base leading-tight text-cover">{name}</h2>
          {text.split("\n").filter(Boolean).map((line, n) => <p key={n} className={line.startsWith("- ") ? "relative pl-3 [overflow-wrap:anywhere] before:absolute before:left-0 before:content-['•']" : "[overflow-wrap:anywhere]"}>{line.replace(/^- /, "").replace(/\*\*/g, "")}</p>)}
        </section>
      ))}</div>
      <p className="mt-1">The score shows that sellers keep paying to advertise. It does not prove profit.</p>
    </article>
  );
}
