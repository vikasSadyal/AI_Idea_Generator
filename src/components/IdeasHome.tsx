"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { askCheck, useChecks } from "@/lib/checks";
import { isDraft } from "@/lib/engine";
import { usePlan } from "@/lib/plan";
import { openIdea, sortIdeas, useOpenIdea, useStore } from "@/lib/store";
import { codeOf, inPath } from "@/lib/address";
import { pathOf, type Tool } from "@/lib/tools";
import { Checking } from "./Checking";
import { DraftMark } from "./Drafts";
import { IdeaBuilder } from "./IdeaBuilder";
import { useStart } from "./IdeaInput";
import { PlanLost, Unlock } from "./Unlock";

const tried = new Set<string>(); // opened by itself once; after that the person presses the button

// Keeps the address and the open idea together. The code in the address opens its idea, and an address without one gets the code of the open idea.
// "missing": the code belongs to no idea here. "wait": the right idea opens in a moment.
function useAddress(tool: Tool): "ok" | "wait" | "missing" {
  const { ready, workspace } = useStore(), open = useOpenIdea(), path = usePathname(), seen = useRef("");
  const { code, part = "" } = inPath(path), asked = code ? Object.keys(workspace.ideas).find(id => codeOf(id) === code) : undefined, openId = open?.id;
  useEffect(() => {
    if (!ready) return;
    const arrived = seen.current !== path;
    seen.current = path;
    if (asked) { if (arrived && asked !== openId) openIdea(asked); }
    else if (!code && openId) history.replaceState(null, "", pathOf(tool, part, openId));
  }, [ready, path, code, part, asked, openId, tool]);
  useEffect(() => () => { seen.current = ""; }, []); // Next keeps pages you left, so coming back counts as arriving
  return !ready ? "wait" : code && !asked ? "missing" : asked && asked !== openId ? "wait" : "ok";
}

// The page of a tool: the progress of a check, or the tool for the idea opened last. Without one it takes the best idea.
export function IdeaRoom({ tool, topics }: { tool: Tool; topics: number }) {
  const { ready } = useStore(), { view } = useChecks(), open = useOpenIdea();
  const { data: plan, failed } = usePlan(), address = useAddress(tool);
  // Checked before there was a plan: now that there is one, fetch the full result.
  const fetchIt = address === "ok" && open && plan && !plan.locked && open.check?.locked && !tried.has(open.id) ? open.id : "";
  useEffect(() => { if (fetchIt && view !== fetchIt) { tried.add(fetchIt); askCheck(fetchIt); } }, [fetchIt, view]);
  if (!ready || address === "wait") return null;
  if (address === "missing") return <section className="board rounded-2xl px-5 py-12 text-center"><h2 className="text-4xl">This idea isn&apos;t here</h2><p className="mx-auto mt-3 max-w-[52ch] text-lg">It was deleted, or it was saved in another account. A link to an idea only opens in the account that has it.</p><Link href="/app/projects" className="btn btn-main btn-lg mt-6">See my ideas</Link></section>;
  if (open && view === open.id) return <Checking key={open.id} idea={open} topics={topics} />;
  if (fetchIt) return null; // the full result is about to be fetched, so don't show an empty report first
  if (open && !plan) return failed ? <PlanLost /> : null;
  if (open && plan?.locked) return <Unlock key={open.id} idea={open} />;
  if (open) return <IdeaBuilder key={open.id} idea={open} tool={tool} />;
  return <IdeasHome />;
}

// A box to start, and the ideas checked before.
export function IdeasHome() {
  const { ready, workspace } = useStore();
  const start = useStart(), router = useRouter();
  const recent = sortIdeas(workspace.ideas).filter(i => i.status !== "Dropped").slice(0, 6);
  return (
    <>
      <section className="board rounded-2xl px-5 py-12 text-center md:py-16">
        <h2 className="text-5xl [font-stretch:80%] md:text-6xl">What do you want to check?</h2>
        <p className="mx-auto mt-3 max-w-[52ch] text-lg">Type an idea and press Enter. The check starts straight away.</p>
        <form action={data => start(String(data.get("idea") ?? ""))} className="mx-auto mt-7 flex max-w-xl gap-2 rounded-xl bg-paper p-2 text-left lift-sm focus-within:outline-3 focus-within:outline-accent">
          <input name="idea" aria-label="Your own idea" placeholder="Tiffin service for students" required maxLength={200} autoComplete="off" enterKeyHint="go" className="min-w-0 flex-1 bg-transparent px-3 pb-1 pt-2 text-lg text-ink outline-none placeholder:text-soft" />
          <button className="btn btn-accent">Check it</button>
        </form>
      </section>
      <h2 className="mb-4 mt-10 text-3xl">Your ideas</h2>
      {recent.length ? <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{recent.map(i => <li key={i.id}><button onClick={() => { openIdea(i.id); router.push(pathOf("check", "", i.id)); }} className="raised raised-link flex h-full w-full gap-4 rounded-xl p-5 text-left"><strong className="text-4xl font-bold leading-none [font-stretch:80%]">{i.evidence?.score ?? "–"}</strong><span className="font-semibold leading-snug">{i.title}{isDraft(i) && <span className="mt-1.5 block"><DraftMark /></span>}</span></button></li>)}</ul>
        : ready && <p className="text-soft">None yet. Check your first idea above, or <Link href="/app/research" className="underline">add your research</Link>.</p>}
    </>
  );
}
