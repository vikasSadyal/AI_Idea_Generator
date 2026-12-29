"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EXAMPLES } from "@/lib/content";

const FREE = "Last hour";
const CHOICES = [FREE, "Today", "This week", "All time"];
// Narrower screens show fewer ideas.
const room = ["", "hidden lg:inline", "hidden xl:inline", "hidden xl:inline"];

const Lock = ({ className }: { className: string }) => (
  <svg viewBox="0 0 14 16" className={className} fill="currentColor" aria-hidden="true"><path d="M3 7V5a4 4 0 0 1 8 0v2h1a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zm2 0h4V5a2 2 0 0 0-4 0z" /></svg>
);

// Ideas from the last hour are free to open. The other choices lead to the plan that includes them.
export function PopularIdeas() {
  const [choice, setChoice] = useState(FREE);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    const away = () => setOpen(false);
    addEventListener("pointerdown", outside);
    addEventListener("focusin", outside);
    addEventListener("keydown", key);
    addEventListener("scroll", away, { passive: true });
    return () => { removeEventListener("pointerdown", outside); removeEventListener("focusin", outside); removeEventListener("keydown", key); removeEventListener("scroll", away); };
  }, [open]);

  return (
    <div className="flex items-center gap-4 whitespace-nowrap">
      <div ref={box} className="relative flex items-center gap-2">
        <span className="max-lg:sr-only">Popular ideas:</span>
        <button ref={button} aria-expanded={open} aria-controls="idea-filter" aria-label={`Popular ideas from: ${choice}`} onClick={() => setOpen(!open)}
          className="-mt-1 flex h-7 items-center gap-1.5 rounded-lg bg-lilac px-3 text-[15px] leading-none font-semibold text-brand hover:bg-tint">
          <span className="pt-[5px]">{choice}</span>
          <svg viewBox="0 0 10 6" className={`w-2.5 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m1 1 4 4 4-4" /></svg>
        </button>
        {open && (
          <ul id="idea-filter" className="unfold absolute right-0 top-full z-10 mt-2 w-56 rounded-lg border border-edge bg-paper p-1.5 text-ink shadow-[0_18px_34px_-14px_rgb(35_1_77/.6)]">
            {CHOICES.map(name => (
              <li key={name}>
                <button aria-pressed={name === choice} onClick={() => { setChoice(name); setOpen(false); button.current?.focus(); }}
                  className="flex w-full items-center justify-between rounded-md px-3 pb-1.5 pt-2.5 text-left hover:bg-tint aria-pressed:bg-tint aria-pressed:font-semibold">
                  {name}
                  {name === FREE ? <span className="rounded-full bg-accent px-2.5 pt-0.5 text-[15px] font-semibold leading-6 text-night">Free</span>
                    : <span className="flex items-center gap-1.5 pt-0.5 text-[15px] font-semibold text-brand"><Lock className="mb-1 h-3" />₹499</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {choice === FREE ? EXAMPLES.slice(0, 4).map((e, n) => <Link key={e.id} href={`/examples#${e.id}`} className={`underline decoration-accent decoration-2 underline-offset-4 hover:text-brand ${room[n]}`}>{e.short}</Link>)
        : <Link href="/pricing#find" className="flex items-center gap-1.5 font-semibold underline decoration-accent decoration-2 underline-offset-4 hover:text-brand"><Lock className="mb-1 h-3.5 text-accent" />Get these ideas for ₹499</Link>}
    </div>
  );
}
