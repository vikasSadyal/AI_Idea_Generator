"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { askAgain, choose, useAsked, useChoice } from "@/lib/consent";
import { track } from "@/lib/track";
import { viewing } from "@/lib/viewing";

const BTN = "rounded-full border px-4 pb-1.5 pt-2.5 font-semibold leading-tight transition-colors";
const LIGHT = `${BTN} border-ink/20 bg-paper hover:bg-tint`;

// The privacy pop-up, with the page blurred behind it. It asks once. "Privacy choices" in the footer opens it again.
export function Privacy() {
  const path = usePathname(), saved = useChoice(), asked = useAsked();
  const [closed, setClosed] = useState(0);
  const reopened = asked > closed;
  // The rules can be read before choosing, and nothing is counted on admin pages or while an admin looks at an account.
  if (saved === "server" || path.startsWith("/admin") || viewing() || (!reopened && (saved || path === "/privacy" || path === "/cookie-policy"))) return null;
  return <Popup key={asked} now={saved === "yes"} settings={reopened} done={answer => {
    setClosed(asked);
    if (answer === saved) return;
    choose(answer);
    if (answer === "yes") track("view"); // this page was opened before they allowed counting
  }} />;
}

function Popup({ now, settings, done }: { now: boolean; settings: boolean; done: (answer: "yes" | "no") => void }) {
  const box = useRef<HTMLDialogElement>(null), [more, setMore] = useState(settings), [count, setCount] = useState(now);
  useEffect(() => { const dialog = box.current; dialog?.showModal(); dialog?.focus(); return () => dialog?.close(); }, []);
  const policy = <Link href="/cookie-policy" className="underline underline-offset-2">Cookie policy</Link>;
  return (
    <dialog ref={box} tabIndex={-1} aria-labelledby="privacy-title" onCancel={e => { e.preventDefault(); done(settings && now ? "yes" : "no"); }}
      className="no-print fixed inset-auto outline-none bottom-4 left-4 m-0 max-h-[85dvh] w-[calc(100%-2rem)] max-w-none overflow-y-auto rounded-2xl bg-paper p-5 text-base text-ink shadow-[0_8px_24px_-8px_rgb(0_0_0/.25)] backdrop:bg-black/40 backdrop:backdrop-blur-sm sm:w-[400px]">
      <h2 id="privacy-title" className="text-xl font-bold">{more ? "Privacy choices" : "We care about your privacy"}</h2>
      {more ? <>
        <p className="mt-2 leading-snug">Choose what this website may do. Read more in our {policy}.</p>
        <div className="mt-4 grid gap-3">
          <div className="flex items-start justify-between gap-4 rounded-xl bg-cream p-4"><p className="leading-snug"><strong className="block font-semibold">Needed</strong>Keeps you logged in, saves your ideas, and tells us when a page breaks.</p><span className="shrink-0 font-semibold">Always on</span></div>
          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl bg-cream p-4"><span className="leading-snug"><strong className="block font-semibold">Counting</strong>Shows us which pages and buttons people use. Never your name or what you type.</span><span className="flex shrink-0 items-center gap-2 font-semibold"><input type="checkbox" checked={count} onChange={e => setCount(e.target.checked)} />On</span></label>
        </div>
      </> : <p className="mt-2 leading-relaxed">This website keeps a few things in your browser that it needs to work. If you allow it, we also count which pages and buttons people use, to make the site better. No ads and no ad trackers. Read our {policy}.</p>}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button className={LIGHT} onClick={() => done("yes")}>Accept all</button>
        <button className={LIGHT} onClick={() => done("no")}>Reject all</button>
        {more ? <button className={`${BTN} border-cover bg-cover text-white hover:bg-night`} onClick={() => done(count ? "yes" : "no")}>Save choices</button> : <button className="px-3 pb-1.5 pt-2.5 font-semibold leading-tight hover:underline" onClick={() => setMore(true)}>Settings</button>}
      </div>
    </dialog>
  );
}
export const PrivacyButton = () => <button onClick={askAgain} className="block py-1.5 text-left leading-snug hover:underline">Privacy choices</button>;
