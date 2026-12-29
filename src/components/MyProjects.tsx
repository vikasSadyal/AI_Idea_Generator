"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { usePages } from "@/components/Pages";
import { FindBox, LibraryBar, Wall } from "@/components/Wall";
import { closeCheck } from "@/lib/checks";
import { isDraft, STATUSES, type Status } from "@/lib/engine";
import { stages } from "@/lib/report";
import { changeIdea, openIdea, sortIdeas, useStore } from "@/lib/store";
import { pathOf } from "@/lib/tools";

// The My projects page, and with "favorites" only the ideas with a heart.
export function MyProjects({ favorites = false }: { favorites?: boolean }) {
  const { ready, workspace } = useStore(), router = useRouter();
  const [find, setFind] = useState("");
  const asked = useSearchParams().get("status"), show = STATUSES.find(s => s.toLowerCase() === asked) ?? "";
  const home = favorites ? "/app/favorites" : "/app/projects", setShow = (s: string) => history.pushState(null, "", s ? `${home}?status=${s.toLowerCase()}` : home);
  const all = sortIdeas(workspace.ideas).filter(i => !favorites || i.fav), text = find.trim().toLowerCase();
  const ideas = all.filter(i => (show ? i.status === show : i.status !== "Dropped") && i.title.toLowerCase().includes(text));
  const { rows, bar } = usePages(ideas), count = (s: string) => all.filter(i => (s ? i.status === s : i.status !== "Dropped")).length;
  if (!ready) return null;
  return (
    <>
      <LibraryBar>
        <select aria-label="Status" className="field w-fit" value={show} onChange={e => setShow(e.target.value)}><option value="">All ({count("")})</option>{STATUSES.map(s => <option key={s} value={s}>{s} ({count(s)})</option>)}</select>
        <FindBox value={find} change={setFind} label={favorites ? "Search my favorites" : "Search my projects"} />
      </LibraryBar>
      {ideas.length ? <Wall tiles={rows.map(i => ({
        key: i.id, title: i.title || "Untitled idea", score: i.evidence?.sellers ? i.evidence.score : null, act: isDraft(i) ? "Continue" : "Open report", idea: i,
        line: isDraft(i) ? "Saved as a draft" : `${stages(i).filter(s => s.done).length} of 6 steps done`, click: () => { closeCheck(); openIdea(i.id); router.push(pathOf("check", "", i.id)); },
        extra: <select aria-label={`Status of ${i.title}`} className="h-9 max-w-24 cursor-pointer rounded-full bg-white/85 px-2.5 pt-0.5 font-medium hover:bg-white" value={i.status} onChange={e => changeIdea(i.id, { status: e.target.value as Status })}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>,
      }))} /> : <p className="py-10 text-center text-lg">{all.length ? "No ideas match." : favorites ? <>No favorites yet. Press the heart on an idea in <Link href="/app/projects" className="font-medium underline">Projects</Link>.</> : <>No ideas yet. <Link href="/app" className="font-medium underline">Check your first one</Link>.</>}</p>}
      {bar}
    </>
  );
}
