"use client";

import { useState } from "react";
import { CALCULATORS, show } from "@/lib/calculators";

export function Calculate({ slug }: { slug: string }) {
  const { inputs, run, formula } = CALCULATORS.find(c => c.slug === slug)!;
  const [typed, setTyped] = useState<Record<string, string>>(() => Object.fromEntries(inputs.map(i => [i.id, String(i.value)])));
  const results = run(Object.fromEntries(inputs.map(i => [i.id, Math.min(1e13, Math.max(0, Number(typed[i.id]) || 0))])));
  const main = results.find(r => r.main)!;
  return (
    <div className="grid overflow-hidden rounded-2xl bg-paper lift lg:grid-cols-[1.1fr_1fr]">
      <form className="grid content-start gap-4 p-6 sm:grid-cols-2 md:p-8" onSubmit={e => e.preventDefault()}>
        {inputs.map(i => (
          <label key={i.id} className="flex flex-col justify-end font-medium">{i.label}{i.unit && ` (${i.unit})`}
            <input type="number" min={0} step="any" inputMode="decimal" className="field mt-1 w-full text-lg" value={typed[i.id]} onChange={e => setTyped({ ...typed, [i.id]: e.target.value })} />
          </label>
        ))}
        <p className="text-soft sm:col-span-2">These are example numbers. Change them to yours. Nothing you type leaves this page.</p>
      </form>
      <div className="bg-[radial-gradient(ellipse_at_100%_0%,var(--color-cover),var(--color-night)_90%)] p-6 text-white md:p-8" aria-live="polite">
        <p className="text-lg">{main.label}</p>
        <p className={`mt-2 font-bold leading-none text-accent [font-stretch:78%] ${typeof main.value === "string" ? "text-4xl" : "text-6xl md:text-7xl"}`}>{show(main)}</p>
        <dl className="mt-7 grid gap-2">{results.filter(r => !r.main).map(r => <div key={r.label} className="flex justify-between gap-4 border-t border-white/20 pt-3"><dt>{r.label}</dt><dd className="text-right font-semibold tabular-nums">{show(r)}</dd></div>)}</dl>
        <p className="mt-7 text-white">How it is worked out: {formula}.</p>
      </div>
    </div>
  );
}
