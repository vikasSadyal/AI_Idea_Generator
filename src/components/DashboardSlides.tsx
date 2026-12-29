"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import dashboard from "../../public/shot-dashboard.webp";
import score from "../../public/step-check.webp";
import market from "../../public/step-market.webp";

// Real pictures of the dashboard. Retake them when it changes a lot.
const SLIDES = [
  [dashboard, "Your dashboard", "All your ideas and their scores in one place."],
  [score, "Your idea's score", "Go or stop, from ads that sellers really pay for."],
  [market, "Your market", "Competitors, good signs and risks."],
] as const;

// Changes every 3 seconds. It waits while the mouse or keyboard is on it, or after you press Pause.
export function DashboardSlides() {
  const [at, setAt] = useState(0), [over, setOver] = useState(false), [focus, setFocus] = useState(false), [stop, setStop] = useState(false);
  const hold = over || focus;
  useEffect(() => {
    if (hold || stop || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setAt((at + 1) % SLIDES.length), 3000);
    return () => clearTimeout(timer);
  }, [at, hold, stop]);
  return (
    <section aria-label="Pictures of the dashboard" onPointerEnter={() => setOver(true)} onPointerLeave={() => setOver(false)} onFocus={e => setFocus(e.target.matches(":focus-visible"))} onBlur={() => setFocus(false)}>
      <div className="overflow-hidden rounded-2xl shadow-[0_0_0_1px_rgb(255_255_255/.35),0_34px_50px_-20px_rgb(10_0_30/.9)]">
        <div className="flex transition-transform duration-700 ease-in-out motion-reduce:transition-none" style={{ transform: `translateX(-${at * 100}%)` }}>
          {SLIDES.map(([src, name], n) => <Image key={name} src={src} alt={`${name}, a picture of the dashboard`} aria-hidden={n !== at} loading="eager" sizes="(min-width: 1024px) 55vw, 1px" className="aspect-video w-full shrink-0 object-cover" />)}
        </div>
      </div>
      <div className="mt-4 flex items-start gap-5">
        <div className="grid flex-1">
          {SLIDES.map(([, name, text], n) => <p key={name} aria-hidden={n !== at} className={`col-start-1 row-start-1 transition-opacity duration-500 ${n === at ? "" : "opacity-0"}`}><strong className="block text-xl font-semibold">{name}</strong>{text}</p>)}
        </div>
        <div className="flex items-center">
          {SLIDES.map(([, name], n) => <button key={name} aria-label={`Show ${name.toLowerCase()}`} aria-current={n === at ? "true" : undefined} onClick={() => setAt(n)} className="grid h-8 place-items-center px-1"><span className={`block h-2.5 rounded-full transition-all duration-500 ${n === at ? "w-8 bg-accent" : "w-2.5 bg-paper/45"}`} /></button>)}
          <button onClick={() => setStop(!stop)} className="ml-2 px-1 pt-1 underline">{stop ? "Play" : "Pause"}</button>
        </div>
      </div>
    </section>
  );
}
