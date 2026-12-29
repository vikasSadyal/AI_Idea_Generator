"use client";

import { useEffect, useRef, useState } from "react";
import { verdictFor } from "@/lib/engine";
import { Icon } from "./Icon";

const INPUTS = [["talks", "Conversations", "chat", 1, 30, ""], ["spend", "Ad spend", "megaphone", 100, 5000, "₹"], ["paid", "Paid orders", "wallet", 1, 10, ""]] as const;
// Made-up test numbers, chosen to show each answer. The card says so.
const DEMOS = [
  { name: "Wedding invitation video maker", talks: 8, spend: 1200, paid: 2 },
  { name: "Class 10 board exam pack", talks: 22, spend: 1800, paid: 6 },
  { name: "Lightroom presets for salons", talks: 9, spend: 2400, paid: 0 },
  { name: "Yoga course for beginners", talks: 12, spend: 1500, paid: 4 },
  { name: "Reels bundle for small shops", talks: 17, spend: 900, paid: 0 },
];
const ANSWERS = {
  good: ["Build it", "trend", "bg-sun text-night", "bg-night text-accent"],
  bad: ["Stop", "warning", "bg-night text-white", "bg-paper text-night"],
  plain: ["Keep testing", "clock", "bg-[linear-gradient(120deg,var(--bar-a),var(--bar-b))] text-white", "bg-paper text-brand"],
} as const;

// The same rule the dashboard uses. A new idea shows every 3 seconds, until someone moves a slider or picks one.
export function TestDemo() {
  const [open, setOpen] = useState(0);
  const [test, setTest] = useState(DEMOS[0]);
  const [mine, setMine] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const show = (n: number) => { setOpen(n); setTest(DEMOS[n]); };
  useEffect(() => {
    if (mine || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false;
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; });
    watch.observe(card.current!);
    const timer = setInterval(() => {
      if (!seen || card.current?.matches(":hover, :focus-within")) return;
      const next = (open + 1) % DEMOS.length;
      setOpen(next); setTest(DEMOS[next]);
    }, 3000);
    return () => { clearInterval(timer); watch.disconnect(); };
  }, [mine, open]);
  const verdict = verdictFor(test);
  const [answer, icon, look, badge] = ANSWERS[verdict.tone];
  return (
    <div ref={card} className="mx-auto w-full max-w-lg lg:max-w-none lg:grid lg:grid-cols-[1.3fr_1fr] lg:items-center lg:gap-x-10 rounded-3xl bg-paper p-5 shadow-[0_0_0_1px_var(--color-line),0_40px_60px_-24px_rgb(var(--shade)_/_.55)] sm:p-7">
      <div>
      <h3 key={test.name} className="unfold text-2xl font-bold">{test.name}</h3>
      <p className="text-base text-soft">Example numbers. Move the sliders to try your own.</p>
      <div className="mt-6 grid gap-6">
        {INPUTS.map(([id, label, sign, step, max, unit]) => (
          <label key={id} className="grid grid-cols-[44px_1fr_auto] items-center gap-x-3 font-medium">
            <span className="row-span-2 grid size-11 place-items-center rounded-xl bg-tint text-brand"><Icon name={sign} /></span>
            <span className="pt-1">{label}</span><span className="text-2xl font-bold leading-none tabular-nums">{unit}{test[id].toLocaleString("en-IN")}</span>
            <input type="range" min={0} max={max} step={step} value={test[id]} className="slider col-span-2 mt-1.5" style={{ "--fill": test[id] / max } as React.CSSProperties}
              onChange={e => { setMine(true); setTest({ ...test, [id]: Number(e.target.value) }); }} />
          </label>
        ))}
      </div>
      </div>
      <div>
      <div className={`mt-7 rounded-2xl p-5 lg:mt-0 lg:px-7 lg:py-10 ${look}`}>
        <div className="flex items-center gap-4">
          <span className={`grid size-14 shrink-0 place-items-center rounded-full ${badge}`}><Icon name={icon} className="size-7" /></span>
          <div aria-live={mine ? "polite" : "off"}><p className="pt-1 text-3xl font-bold leading-none [font-stretch:88%]">{answer}</p><p className="mt-1 leading-snug">{verdict.text.replace(/^[^:]+: (.)/, (_, first: string) => first.toUpperCase())}</p></div>
        </div>
        <div className="mt-4 grid grid-cols-5 gap-1.5" aria-hidden="true">{[1, 2, 3, 4, 5].map(n => <span key={n} className={`h-2.5 rounded-full ${test.paid >= n ? verdict.tone === "good" ? "bg-night" : "bg-accent" : "bg-white/25"}`} />)}</div>
      </div>
      <div className="mt-5 flex justify-center gap-1">{DEMOS.map((d, n) => <button key={d.name} aria-label={d.name} aria-pressed={n === open} onClick={() => { setMine(true); show(n); }} className="grid size-7 place-items-center"><span className={`h-2.5 rounded-full ${n === open ? "w-6 bg-cover" : "w-2.5 bg-line"}`} /></button>)}</div>
      </div>
    </div>
  );
}
