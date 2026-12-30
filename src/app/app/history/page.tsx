"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePages } from "@/components/Pages";
import { FindBox, LibraryBar, Wall } from "@/components/Wall";
import { closeCheck } from "@/lib/checks";
import type { Idea } from "@/lib/engine";
import { openIdea, useStore } from "@/lib/store";
import { pathOf } from "@/lib/tools";

const toDate = (at: string) => { const d = new Date(at); return Number.isNaN(d.getTime()) ? null : d; };
const dayName = (at: string) => { const d = toDate(at); return d ? d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "Unknown date"; };
const time = (at: string) => { const d = toDate(at); return d ? d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : ""; };

// Every check you ran and every draft you saved, newest first.
export default function History() {
  const { ready, workspace } = useStore(), router = useRouter(), [find, setFind] = useState("");
  const list = Object.values(workspace.ideas).flatMap((idea): { idea: Idea; at: string; text: string; score: number | null }[] => {
    const old = (idea.history ?? []).filter(h => h.at !== idea.check?.at).map(h => ({ idea, at: h.at, text: `${h.sellers} sellers`, score: h.score }));
    const now = idea.check ? { idea, at: idea.check.at, text: idea.evidence ? `${idea.evidence.sellers} sellers` : "Checked", score: idea.evidence?.score ?? null } : { idea, at: idea.createdAt, text: "Saved", score: idea.evidence?.score ?? null };
    return [...old, now];
  }).sort((a, b) => b.at.localeCompare(a.at));
  const words = find.trim().toLowerCase(), { rows, bar } = usePages(list.filter(r => !words || `${r.idea.title} ${r.idea.base} ${r.text}`.toLowerCase().includes(words)));
  if (!ready) return <p role="status" className="py-12 text-center text-lg text-soft">Loading your history…</p>;
  const days = [...new Set(rows.map(r => dayName(r.at)))];
  return (
    <>
      <LibraryBar><FindBox value={find} change={setFind} label="Search my history" /></LibraryBar>
      {days.map(day => (
        <section key={day} className="mb-4">
          <h2 className="mb-3 text-lg font-medium">{day}</h2>
          <Wall tiles={rows.filter(r => dayName(r.at) === day).map((r, n) => ({
            key: `${r.idea.id}${r.at}${n}`, title: r.idea.title || "Untitled idea", line: [r.text, time(r.at)].filter(Boolean).join(", "), score: r.score, act: "Open this idea", idea: r.idea,
            click: () => { closeCheck(); openIdea(r.idea.id); router.push(pathOf("check", "", r.idea.id)); },
          }))} />
        </section>
      ))}
      {!rows.length && <p className="py-10 text-center text-lg">{list.length ? "Nothing here has these words." : <>Nothing here yet. <Link href="/app" className="font-medium underline">Check your first idea</Link>.</>}</p>}
      {bar}
    </>
  );
}
