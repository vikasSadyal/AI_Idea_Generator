"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EXAMPLES } from "@/lib/content";
import { isDraft, STRONG, type Idea } from "@/lib/engine";
import type { Trending } from "@/lib/trending";
import { Icon } from "./Icon";
import { useStart } from "./IdeaInput";
import { Facebook } from "./Logo";
import { FindBox, TAB, type Tile, Wall } from "./Wall";

type Dated = Tile & { day: string };
const FILTERS = [["all", "All", ""], ["mine", "My ideas", "folder"], ["strong", "Strong scores", "bars"], ["trending", "Trending", "trend"], ["ads", "From real ads", "facebook"]] as const;
const SORTS = [["mix", "For you"], ["score", "Best score"], ["new", "Newest"]] as const;
const MOST = 12;
type Filter = (typeof FILTERS)[number][0];

// The dashboard's wall of ideas, as pictures: your own, six from real ads, and what people check here now. Pointing at one shows its button.
export function IdeaFeed({ ideas, open, big = false }: { ideas: Idea[]; open: (id: string) => void; big?: boolean }) {
  const start = useStart();
  const [show, setShow] = useState<Filter>("all"), [busy, setBusy] = useState(""), [trending, setTrending] = useState<Trending[] | null>(null), [words, setWords] = useState(""), [sort, setSort] = useState<(typeof SORTS)[number][0]>("mix");
  useEffect(() => {
    let here = true;
    void fetch("/api/trending").then(r => r.json() as Promise<{ list?: Trending[] }>).catch(() => ({ list: [] })).then(a => { if (here) setTrending(a.list ?? []); });
    return () => { here = false; };
  }, []);
  const use = async (text: string) => { setBusy(text); await start(text); setBusy(""); };
  const has = (text: string) => words.toLowerCase().split(/\s+/).every(w => text.toLowerCase().includes(w));
  const want = (kind: "mine" | "trending" | "ads", score: number | null | undefined) => show === "all" || show === kind || (show === "strong" && (score ?? 0) >= STRONG);
  const own = new Set(ideas.map(i => i.base.toLowerCase()));
  const mine = ideas.filter(i => want("mine", i.evidence?.score) && has(i.title)).slice(0, MOST);
  const hot = (trending ?? []).filter(t => want("trending", t.score) && has(t.name) && (show !== "all" || !own.has(t.name))).slice(0, MOST);
  const ads = EXAMPLES.filter(e => want("ads", e.score) && has(`${e.title} ${e.short}`));
  const tile = (key: string, title: string, line: string, score: number | null, act: string, click: () => void): Dated => ({ key, title, line, score, act, click, day: "" });
  // Ideas from real ads have no date, so they come last under "Newest".
  const tiles: Dated[] = [
    ...mine.map(i => ({ ...tile(i.id, i.title || "Untitled idea", isDraft(i) ? "My idea, a draft" : i.evidence ? `My idea, ${i.evidence.sellers} sellers` : "My idea", i.evidence?.score ?? null, isDraft(i) ? "Go on with it" : "Open this idea", () => open(i.id)), idea: i, day: (i.check?.at ?? i.createdAt).slice(0, 10) })),
    ...ads.map(e => tile(e.id, e.title, `${e.sellers} sellers, from ₹${e.price}`, e.score, "Use this idea", () => void use(e.title))),
    ...hot.map(t => ({ ...tile(`hot-${t.name}`, t.name[0].toUpperCase() + t.name.slice(1), `Trending, ${t.people.toLocaleString("en-IN")} ${t.people === 1 ? "person" : "people"} checked it`, t.score, "Use this idea", () => void use(t.name)), day: t.last })),
  ];
  if (sort === "score") tiles.sort((a, b) => (b.score ?? -1) - (a.score ?? -1)); else if (sort === "new") tiles.sort((a, b) => b.day.localeCompare(a.day));
  return (
    <section aria-label="Ideas" className={big ? "mt-4" : "mt-14"}>
      {big ? <label className="mx-auto mb-8 flex max-w-2xl items-center gap-3 rounded-full bg-paper pl-6 text-lg lift focus-within:outline-3 focus-within:outline-accent"><Icon name="search" className="size-6" /><input autoFocus value={words} onChange={e => setWords(e.target.value)} aria-label="Search ideas" placeholder="Search ideas, for example yoga" className="w-full min-w-0 bg-transparent pb-3 pr-6 pt-4 outline-none" /></label> : <h2 id="discover" className="mb-4 scroll-mt-24 text-2xl font-medium">Discover ideas</h2>}
      <div className="mg-tabs z-20 mb-4 flex flex-wrap items-center gap-1 rounded-2xl p-1.5 md:sticky md:top-2.5">
        <div role="group" aria-label="Which ideas" className="flex max-w-full gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{FILTERS.map(([id, name, icon]) => <button key={id} aria-pressed={show === id} onClick={() => setShow(id)} className={`${TAB} ${show === id ? "bg-black/8" : "hover:bg-black/4"}`}>{icon === "facebook" ? <Facebook className="mb-1 size-4.5" /> : icon && <Icon name={icon} className="mb-1 size-4.5" />}{name}</button>)}</div>
        {!big && <div className="ml-auto max-sm:w-full"><FindBox value={words} change={setWords} label="Search these ideas" /></div>}
        <div role="group" aria-label="Order" className={`flex gap-1 ${big ? "ml-auto" : ""}`}>{SORTS.map(([id, name]) => <button key={id} aria-pressed={sort === id} onClick={() => setSort(id)} className={`${TAB} ${sort === id ? "bg-black/8" : "hover:bg-black/4"}`}>{name}</button>)}</div>
      </div>
      <Wall tiles={tiles} busy={busy} />
      {!mine.length && !hot.length && !ads.length && <p role="status" className="rounded-[22px] bg-paper p-6 lift-sm">{trending === null && show === "trending" ? "Loading the list…" : words ? <>Nothing here has these words. <button className="font-medium underline" disabled={Boolean(busy)} onClick={() => void use(words)}>Check “{words}” as a new idea</button></> : show === "mine" ? "No ideas yet. Type one in the big box above." : "Nothing here yet."}</p>}
      <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1">{ideas.length > MOST && <Link href="/app/projects" className="underline">See all my projects</Link>}<Link href="/app/trending" className="underline">All trending ideas</Link><Link href="/app/research" className="underline">Find more ideas</Link></p>
    </section>
  );
}
