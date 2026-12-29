"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { Icon } from "./Icon";

export type Step = { name: string; icon: string; short: string; text: string; links: readonly (readonly [icon: string, name: string, href: string])[]; picture?: StaticImageData; alt?: string };

// A dark box: the steps in a list on the left, and the open one with its picture on the right.
export function StepTabs({ steps }: { steps: Step[] }) {
  const [open, setOpen] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const step = steps[open];
  function keys(e: React.KeyboardEvent) {
    const to = { ArrowDown: open + 1, ArrowRight: open + 1, ArrowUp: open - 1, ArrowLeft: open - 1, Home: 0, End: steps.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const n = (to + steps.length) % steps.length;
    setOpen(n);
    tabs.current[n]?.focus();
  }
  return (
    <div className="mt-9 grid gap-5 lg:grid-cols-[1fr_1.45fr]">
      <div role="tablist" aria-label="The steps" aria-orientation="vertical" onKeyDown={keys} className="grid content-start gap-3">
        {steps.map((s, n) => (
          <button key={s.name} ref={el => { tabs.current[n] = el; }} role="tab" id={`step-${n}`} aria-selected={n === open} aria-controls="step-panel" tabIndex={n === open ? 0 : -1} onClick={() => setOpen(n)}
            className={`flex items-center gap-4 rounded-2xl px-4 py-3 text-left leading-tight ring-1 transition-colors ${n === open ? "bg-white/12 ring-accent" : "bg-white/5 ring-white/12 hover:bg-white/10"}`}>
            <span className={`grid size-10 shrink-0 place-items-center rounded-full pt-0.5 font-semibold ${n === open ? "bg-accent text-night" : "bg-white/12"}`}>{n + 1}</span>
            <span className="pt-1"><strong className="block text-lg font-semibold">{s.name}</strong><span className="text-base text-white">{s.short}</span></span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id="step-panel" aria-labelledby={`step-${open}`} tabIndex={0} className="flex min-w-0 flex-col rounded-[22px] bg-white/7 p-5 ring-1 ring-white/12 md:p-8">
        <h3 className="text-3xl">{step.name}</h3>
        <p className="mt-3 text-lg text-white">{step.text}</p>
        {step.picture && <Image src={step.picture} alt={step.alt ?? ""} sizes="(min-width: 1024px) 55vw, 92vw" className="mt-6 aspect-[16/8] w-full rounded-xl object-cover object-top" />}
        {!step.picture && <span aria-hidden="true" className="bento mt-6 grid min-h-52 flex-1 place-items-center rounded-xl bg-black/20"><span className="gloss grid size-28 -rotate-6 place-items-center rounded-[30px] text-accent"><Icon name={step.icon} className="size-14" /></span></span>}
        <p className="mb-3 pt-6 text-base text-white">Try it yourself</p>
        <ul className="grid gap-3 sm:grid-cols-2">{step.links.map(([icon, name, href]) => <li key={name}><Link href={href} className="flex h-full items-center gap-3 rounded-xl bg-black/30 px-4 pb-3 pt-3.5 font-medium leading-tight hover:bg-black/50"><Icon name={icon} className="mb-0.5 text-accent" />{name}</Link></li>)}</ul>
      </div>
    </div>
  );
}
