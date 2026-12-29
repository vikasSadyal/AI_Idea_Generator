"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useChecks } from "@/lib/checks";
import { STATUSES, type Idea } from "@/lib/engine";
import { reportText } from "@/lib/reporttext";
import { changeIdea, openIdea, sortIdeas, useOpenIdea, useStore } from "@/lib/store";
import { pathOf, toolAt } from "@/lib/tools";
import { usePlan } from "@/lib/plan";
import { track } from "@/lib/track";
import { Heart } from "./Heart";
import { Icon } from "./Icon";

// Which idea and tool have the edit form open. It is shared, because the button is in the bar and the form is in the page.
let editKey = "";
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useEditing = () => useSyncExternalStore(subscribe, () => editKey, () => "");
const setEditing = (key: string) => { editKey = key; listeners.forEach(l => l()); };

// A button that opens a small menu under it. It closes on Escape, on a click outside, and when the menu asks.
function Drop({ label, name, right = false, wide = "w-80", children }: { label: ReactNode; name?: string; right?: boolean; wide?: string; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), id = useId();
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    addEventListener("pointerdown", outside); addEventListener("keydown", key);
    return () => { removeEventListener("pointerdown", outside); removeEventListener("keydown", key); };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button id={`${id}-button`} ref={button} className="btn whitespace-nowrap" aria-label={name} aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}>
        {label}
        <svg viewBox="0 0 10 6" className={`ml-2 inline w-2.5 shrink-0 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m1 1 4 4 4-4" /></svg>
      </button>
      {open && <div id={id} className={`absolute top-full z-40 mt-2 ${wide} max-w-[calc(100vw-2.5rem)] rounded-2xl bg-paper p-2 text-ink lift ${right ? "right-0" : "left-0"}`}>{children(() => { setOpen(false); document.getElementById(`${id}-button`)?.focus(); })}</div>}
    </div>
  );
}

// Three menus for the open idea: another project, its status, and the actions (edit, copy and PDF).
// They are in the bar at the top, and inside the page on smaller screens.
export function IdeaTools({ className = "" }: { className?: string }) {
  const tool = toolAt(usePathname()), idea = useOpenIdea(), { view } = useChecks(), now = useEditing(), { data: plan } = usePlan(), { workspace } = useStore();
  const [said, setSaid] = useState("");
  if (!tool || !idea || view === idea.id || !plan || plan.locked) return null;
  const key = `${idea.id}/${tool.id}`, editing = now === key;
  // The whole report as text, ready to paste into any AI.
  async function copy(x: Idea) {
    track("copy", "report");
    try { await navigator.clipboard.writeText(reportText(x)); setSaid("Copied. Paste it into any AI."); } catch { setSaid("Didn't copy. Try again."); }
    setTimeout(() => setSaid(""), 2500);
  }
  const edit = () => {
    if (!editing) { track("edit"); scrollTo({ top: 0 }); }
    setEditing(editing ? "" : key);
  };
  const row = (icon: string, name: string, text: string, act: () => void) => (
    <button onClick={act} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left leading-tight hover:bg-tint">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-tint text-brand"><Icon name={icon} className="size-5" /></span>
      <span><span className="block pt-0.5 font-semibold">{name}</span><span aria-live="polite">{text}</span></span>
    </button>
  );
  const projects = sortIdeas(workspace.ideas).filter(i => i.status !== "Dropped" || i.id === idea.id);
  return (
    <div className={`no-print items-center gap-2 ${className}`}>
      <Heart idea={idea} />
      <Drop label="Projects" name="Projects: open another one" wide="w-80">{close => <>
        <ul className="max-h-80 overflow-y-auto">{projects.map(i => { const on = i.id === idea.id; return (
          <li key={i.id}><button aria-pressed={on} onClick={() => { close(); if (!on) { track("step", "project"); openIdea(i.id); history.pushState(null, "", pathOf(tool.id, "", i.id)); scrollTo({ top: 0 }); } }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left leading-tight hover:bg-tint ${on ? "bg-tint" : ""}`}>
            <strong className="grid size-10 shrink-0 place-items-center rounded-xl bg-cover pt-0.5 font-bold tabular-nums text-white">{i.evidence?.score ?? "–"}</strong>
            <span className="line-clamp-2 min-w-0 flex-1 pt-0.5 font-medium [overflow-wrap:anywhere]">{i.title || "Untitled idea"}</span>{on && <Icon name="tick" className="size-5 shrink-0 text-brand" />}
          </button></li>); })}</ul>
        <Link href="/app/projects" onClick={close} className="mt-1 flex items-center gap-2 rounded-xl px-3 pb-1.5 pt-2.5 font-semibold text-brand hover:bg-tint"><Icon name="layers" className="mb-1 size-5" />See all projects</Link>
      </>}</Drop>
      <Drop label={<><span className="max-sm:hidden">Status: </span>{idea.status}</>} name={`Status: ${idea.status}`} wide="w-48">{close => STATUSES.map(s => (
        <button key={s} aria-pressed={idea.status === s} onClick={() => { changeIdea(idea.id, { status: s }); close(); }} className={`flex w-full items-center justify-between rounded-xl px-3 pb-1.5 pt-2.5 text-left font-medium hover:bg-tint ${idea.status === s ? "bg-tint" : ""}`}>
          {s}{idea.status === s && <Icon name="tick" className="mb-1 size-5 text-brand" />}
        </button>))}</Drop>
      <Drop label="Actions" right wide="w-68 sm:w-80">{close => <>
        {row("settings", editing ? "Close editing" : "Edit idea", "Change the words, buyer or price", () => { close(); edit(); })}
        {row("layers", "Copy report", said || "The whole report, to paste into any AI", () => void copy(idea))}
        {row("file", "Save as PDF", "Print it or keep a file", () => { close(); track("pdf"); setTimeout(() => print(), 50); })}
      </>}</Drop>
    </div>
  );
}
