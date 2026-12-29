"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Trending } from "@/lib/trending";
import { useStart } from "./IdeaInput";
import { usePages } from "./Pages";
import { SUN } from "./Tiles";

type Answer = { list?: Trending[]; error?: string; login?: boolean };
const day = (at: string) => new Date(`${at}T12:00:00+05:30`).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });
const people = (n: number) => `${n.toLocaleString("en-IN")} ${n === 1 ? "person" : "people"}`;

// What people really check on this site, most people first. The server sends only subjects and counts (lib/trending.ts).
export function TrendingIdeas() {
  const start = useStart(), [answer, setAnswer] = useState<Answer | null>(null), [busy, setBusy] = useState("");
  useEffect(() => {
    let here = true;
    void fetch("/api/trending").then(r => r.json() as Promise<Answer>).catch((): Answer => ({ error: "The list couldn't be loaded. Look at your internet connection." })).then(a => { if (here) setAnswer(a); });
    return () => { here = false; };
  }, []);
  const list = answer?.list ?? [], most = list[0]?.people ?? 1, ranked = list.map((t, n) => ({ ...t, rank: n + 1 })), pages = usePages(ranked);
  const go = async (text: string) => { setBusy(text); await start(text); setBusy(""); };
  if (!answer) return <p role="status" className="rounded-3xl bg-paper p-6 lift-sm">Loading the list…</p>;
  if (!list.length) return (
    <section className="rounded-3xl bg-paper p-6 lift-sm"><h2 className="text-2xl">{answer.error ? "The list isn't here" : "No trending ideas yet"}</h2>
      <p className="mb-4 mt-2 max-w-[70ch] leading-snug">{answer.error ?? "This list fills up by itself as people check their ideas here."}</p>
      <Link href={answer.login ? "/login" : "/app/ideas"} className="btn btn-main">{answer.login ? "Log in" : "Check your idea"}</Link></section>
  );
  return (
    <>
      <ol className="grid gap-2.5">{pages.rows.map(t => (
        <li key={t.name} className={`flex flex-wrap items-center gap-x-5 gap-y-3 rounded-3xl px-5 py-4 lift-sm ${t.rank === 1 ? SUN : "bg-paper"}`}>
          <p className="w-14 text-center leading-none"><span className="block text-base">Rank</span><strong className="mt-1 block text-4xl font-bold text-brand [font-stretch:78%]">{t.rank}</strong></p>
          <div className="min-w-0 flex-1 basis-52"><h2 className="text-xl leading-tight first-letter:uppercase [overflow-wrap:anywhere]">{t.name}</h2><p className="mt-0.5 text-base">Last checked {day(t.last)}{t.week > 0 && `, by ${people(t.week)} this week`}</p></div>
          <p className="w-24 leading-none"><span className="block text-base">Score</span>{t.score == null ? <span className="mt-2 block leading-tight">No score yet</span> : <span className="mt-1 block whitespace-nowrap"><strong className="text-4xl font-bold tabular-nums [font-stretch:78%]">{t.score}</strong> of 100</span>}</p>
          <div className="min-w-36 flex-1 sm:w-52 sm:flex-none"><p className="font-semibold leading-tight">{people(t.people)}</p><span aria-hidden="true" className={`mt-1 block h-3 overflow-hidden rounded-full ${t.rank === 1 ? "bg-paper/70" : "bg-lilac"}`}><i className="block h-full rounded-full bg-[linear-gradient(90deg,var(--bar-a),var(--bar-b))]" style={{ width: `${Math.max(6, (t.people / most) * 100)}%` }} /></span></div>
          <button className="btn btn-main max-sm:w-full" disabled={Boolean(busy)} aria-label={`Check this idea: ${t.name}`} onClick={() => void go(t.name)}>{busy === t.name ? "Opening…" : "Check this idea"}</button>
        </li>))}</ol>
      {pages.bar}
      <p className="mt-4 max-w-[90ch] leading-snug">Counted from the ideas people check here. The idea with the most people is first, then the one with the best score. We show the idea and its score, never who typed it, their notes or their report. Many checks don&apos;t prove that an idea earns money.</p>
    </>
  );
}
