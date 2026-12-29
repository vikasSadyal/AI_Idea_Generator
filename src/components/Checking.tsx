"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EXAMPLES, GUIDES, POSTS } from "@/lib/content";
import { CALCULATORS } from "@/lib/calculators";
import { TEMPLATES } from "@/lib/library";
import { askCheck, canScan, closeCheck, finishScan, quickCheck, scanned, searchWords, startScan, useChecks } from "@/lib/checks";
import { isWhole, useReport } from "@/lib/fullreport";
import { fresh } from "@/lib/signals";
import { track } from "@/lib/track";
import type { Idea } from "@/lib/engine";
import { signalFor } from "@/lib/report";
import { Icon } from "./Icon";

const READ = [
  ...CALCULATORS.map(c => ({ group: "Calculators", name: c.name, text: c.summary, href: `/calculators/${c.slug}`, icon: c.icon })),
  ...TEMPLATES.map(t => ({ group: "Templates", name: t.name, text: t.summary, href: `/templates/${t.slug}`, icon: t.icon })),
  ...GUIDES.map(g => ({ group: "Guides", name: g.title, text: g.summary, href: `/guides/${g.slug}`, icon: "book" })),
  ...POSTS.map(p => ({ group: "Articles", name: p.title, text: p.summary, href: `/blog/${p.slug}`, icon: "file" })),
  { group: "Ideas", name: "Ideas from real ads", text: `${EXAMPLES.length} ideas with their scores.`, href: "/examples", icon: "bulb" },
  { group: "Guides", name: "Why ideas fail", text: "Common mistakes and how to avoid them.", href: "/why-ideas-fail", icon: "warning" },
  { group: "Guides", name: "Glossary", text: "Business words in plain English.", href: "/glossary", icon: "question" },
];
const GROUPS = ["All", "Calculators", "Templates", "Guides", "Articles", "Ideas"];

function openReport() { track("report"); closeCheck(); window.scrollTo({ top: 0, behavior: "instant" }); }

// Starts the check of one idea and shows how far it is. Every line is something that really happens.
export function Checking({ idea, topics }: { idea: Idea; topics: number }) {
  const { busy, extension, phone, many, pricing, chosen, asked, full, live, done, steps, message, startedAt } = useChecks();
  const ai = useReport(idea.id);
  const [shown, setShown] = useState(0); // the quick check is over in a moment, so its lines appear one by one
  const [now, setNow] = useState(0);
  const [group, setGroup] = useState("All");
  const waiting = asked === idea.id, running = busy === idea.id;

  useEffect(() => {
    if (!waiting || busy) return;
    if (full) { const had = idea.check?.plain ? undefined : idea.check?.keywords?.map(k => k.words); void startScan(idea.id, had ?? searchWords(idea.base)); return; }
    // A short moment to see what is going to happen.
    const timer = setTimeout(() => quickCheck(idea.id, idea.base, scanned(idea)), 900);
    return () => clearTimeout(timer);
  }, [waiting, busy, full, idea]);

  const failed = !waiting && !running && !idea.check && !idea.evidence;
  const closed = Boolean(idea.check?.locked) && !waiting && !running; // no plan yet: only the number of sellers came back
  const found = closed ? Boolean(idea.check?.seen) : Boolean(idea.evidence?.sellers);
  const read = (kind: string) => !waiting && done.includes(kind);
  // Reading happens in any order. The lines after it tick one by one, and only when that work was possible.
  const past = (n: number) => !waiting && !failed && shown > n;
  const sellers = (n: number) => ({ done: past(n) && found, note: past(n) && !found ? (live && !read("facebook") ? "This needs Facebook ads" : live ? "No related sellers found" : "We have no close subject yet") : "" });
  const unread = (kind: string) => (!waiting && !running && !read(kind) ? "Couldn't read this" : waiting ? "" : steps[kind] ?? "");
  const list = waiting ? [] : chosen, readNow = (words: string) => idea.check?.keywords?.some(k => k.words === words && (k.sellers != null || k.paid != null || k.trend != null));
  const reads = pricing ? 2 : 1; // the lines between the three places and the score
  const lines = live ? [
    many ? { text: list.length > 1 ? `Choose ${list.length} keywords` : "Choose the keywords", done: list.length > 0, note: "AI turns your idea into what people search for" } : { text: "Save your idea", done: true, note: "" },
    { text: "Read Facebook ads", done: read("facebook"), note: unread("facebook") },
    { text: "Read Google Search", done: read("search"), note: unread("search") },
    { text: "Read Google Trends", done: read("trend"), note: unread("trend") },
    ...(pricing ? [{ text: "Read competitors' prices", done: read("prices"), note: !waiting && running && !steps.prices ? "Starts after Google Search" : unread("prices") }] : []),
    { text: "Count the sellers", ...sellers(3 + reads) },
    { text: "Work out the score", ...sellers(4 + reads) },
    { text: "Read news, apps and reviews", done: !waiting && !running && fresh(idea), note: !waiting && !running && !ai.busy && !fresh(idea) ? "Couldn't read this" : "" },
    { text: "Write your report with AI", done: !waiting && !running && !ai.busy && isWhole(idea), note: ai.busy ? "It takes about a minute" : !waiting && !running && !isWhole(idea) ? "Not finished. You can start it again in the report" : "" },
  ] : [
    { text: "Save your idea", done: shown > 0, note: "" },
    { text: `Compare it with ${topics} subjects`, done: past(1), note: "" },
    { text: "Count the sellers", ...sellers(2) },
    { text: "See how long they advertise", ...sellers(3) },
    { text: "Work out the score", ...sellers(4) },
    { text: "List the risks", done: past(5), note: "" },
    { text: "Write questions to ask buyers", done: past(6), note: "" },
    { text: "Put your report together", done: past(7), note: "" },
  ];
  const finished = !waiting && !running && (failed || (shown >= lines.length && !(live && ai.busy)));
  const reached = live ? lines.filter(l => l.done).length : shown;
  const percent = finished ? 100 : Math.round((reached / lines.length) * 100);

  useEffect(() => {
    if (shown >= lines.length || waiting || (running && (live || shown >= 1))) return;
    const timer = setTimeout(() => setShown(n => (live ? Math.max(n, 3 + reads) : n) + 1), 450);
    return () => clearTimeout(timer);
  }, [live, shown, waiting, running, lines.length, reads]);
  // The score stays for a moment, then the report opens by itself.
  // Our saved research is only the start: with the extension and a plan, the fresh scan of this idea follows by itself.
  const goesOn = finished && !failed && !closed && !live && extension && !phone && !scanned(idea) && canScan();
  const opens = finished && !failed && !goesOn;
  useEffect(() => {
    if (!opens) return;
    const timer = setTimeout(openReport, 2500);
    return () => clearTimeout(timer);
  }, [opens]);
  useEffect(() => {
    if (!goesOn || busy) return;
    const timer = setTimeout(() => { setShown(0); askCheck(idea.id, true); }, 1500);
    return () => clearTimeout(timer);
  }, [goesOn, busy, idea.id]);
  useEffect(() => {
    if (finished) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [finished]);

  const signal = signalFor(idea), seconds = Math.max(0, Math.round((now - startedAt) / 1000));
  const paused = running && Object.values(steps).some(text => text.includes("PAUSED"));
  const links = READ.filter(r => group === "All" || r.group === group);
  return (
    <div className="no-print">
      <section className="board rounded-2xl p-5 md:p-9" aria-label="Checking your idea">
        <div className="grid items-center gap-8 lg:grid-cols-[280px_1fr]">
          <div className="radar radar-light mx-auto w-full max-w-60 lg:max-w-none" role="progressbar" aria-label="Check" aria-valuenow={percent}>
            {!finished && <i className="radar-sweep" />}
            <span className="absolute inset-0 grid place-content-center text-center">
              <strong className="text-6xl font-bold leading-none [font-stretch:80%]">{finished && found && !closed ? idea.evidence!.score : finished ? "Done" : `${percent}%`}</strong>
              {finished && found && !closed && <span className="text-lg">of 100</span>}
            </span>
          </div>
          <div>
            <h2 className="text-4xl md:text-5xl">{failed && finished ? "The check didn't work" : goesOn ? "Now reading fresh ads" : finished && closed ? found ? "Your result is ready" : "Nothing saved on this yet" : finished ? signal.word === "No score" ? "No score yet" : signal.word : "Checking your idea"}</h2>
            <p className="mt-2 max-w-[52ch] text-lg">{goesOn ? "Next we read Facebook ads, Google Search and Google Trends for your idea. It starts by itself." : finished ? (failed ? message?.text : closed ? found ? `We found ${idea.check!.seen} sellers for "${idea.check!.words}".` : "We have no saved research on this subject." : signal.line) : idea.title}</p>
            {!finished && <p className="mt-3 text-lg font-semibold">Checkpoint {Math.min(reached + 1, lines.length)} of {lines.length}</p>}
            <ul className={`mt-6 grid gap-x-6 gap-y-2.5 xl:grid-flow-col xl:grid-cols-2 ${lines.length > 8 ? "xl:grid-rows-5" : "xl:grid-rows-4"}`} aria-live="polite">
              {lines.map((l, n) => {
                const active = !finished && !l.done && (live && running ? (many && !list.length ? n === 0 : n > 0 && n <= 2 + reads) : live ? n === lines.length - 1 && ai.busy : n === reached);
                return (
                  <li key={l.text} className={`grid grid-cols-[36px_1fr] items-center gap-3 ${l.done || active ? "" : "text-soft"}`}>
                    <span className={`grid size-9 place-items-center rounded-full ${l.done ? "gloss-neon text-night" : "bg-tint"} ${active ? "motion-safe:animate-pulse" : ""}`}>{l.done ? <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500" /></svg> : <span className="pt-1 font-semibold">{n + 1}</span>}</span>
                    <span className="pt-1 leading-snug">{l.text}{l.done && <span className="sr-only">, done</span>}{l.note && !l.done && <span className="block text-base text-soft">{l.note}</span>}</span>
                  </li>
                );
              })}
            </ul>
            {busy && !running && <p className="mt-5">Another idea is being checked. This one starts after it.</p>}
            {live && running && <p className="mt-5">{seconds} seconds. {many ? "This runs in background tabs for a few minutes." : "This runs in background tabs for about a minute."} You can keep working.</p>}
            {live && running && !many && <p className="mt-2">Your extension is an older version, so it searches one keyword. <Link href="/extension" target="_blank" className="font-semibold underline">Get the new one</Link> to search 10.</p>}
            {live && running && many && !pricing && <p className="mt-2">Your extension is an older version, so it can&apos;t read competitors&apos; prices. <Link href="/extension" target="_blank" className="font-semibold underline">Get the new one</Link></p>}
            {live && running && list.length > 1 && <ul aria-label="Keywords" className="mt-4 flex flex-wrap gap-2">{list.map(k => <li key={k} className={`rounded-full px-3.5 pb-1 pt-2 leading-tight ${readNow(k) ? "bg-accent text-night" : "bg-tint"}`}>{k}</li>)}</ul>}
            {live && running && idea.check?.kind === "live" && Boolean(idea.evidence?.sellers) && <div className="mt-5 flex flex-wrap items-center gap-4"><p className="pt-1">{idea.evidence!.sellers} sellers found so far.</p><button onClick={openReport} className="btn">See the results so far</button></div>}
            {live && !running && ai.busy && <div className="mt-5 flex flex-wrap items-center gap-4"><p className="pt-1">The scan is done. AI is writing every part of your report.</p><button onClick={openReport} className="btn">Open it now</button></div>}
            {paused && <button onClick={finishScan} className="btn mt-4">Finish without it</button>}
            {finished && !failed && message?.id === idea.id && <p className="mt-5">{message.text}</p>}
            {finished && !goesOn && <div className="mt-7 flex flex-wrap items-center gap-4"><button onClick={failed ? closeCheck : openReport} className="btn btn-accent btn-lg">{failed ? "Open my idea" : closed ? "Go on" : "See my report"}</button>{!failed && <p className="pt-1">{closed ? "The next step is opening…" : "Your report is opening…"}</p>}</div>}
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-3xl">Look around while you wait</h2>
        <div className="mt-4 flex flex-wrap gap-2">{GROUPS.map(g => <button key={g} aria-pressed={group === g} onClick={() => setGroup(g)} className={`rounded-full px-4 pb-1 pt-2 font-medium ${group === g ? "bg-cover text-white" : "bg-paper text-ink lift-sm hover:bg-tint"}`}>{g}</button>)}</div>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {links.map(r => <li key={r.href}><Link href={r.href} target="_blank" className="raised raised-link flex h-full gap-3 rounded-xl p-4"><span className="grid size-11 shrink-0 place-items-center rounded-lg gloss text-white"><Icon name={r.icon} /></span><span className="leading-snug"><strong className="block pt-1 font-semibold">{r.name}</strong><span className="text-base text-soft">{r.text}</span></span></Link></li>)}
        </ul>
        <p className="mt-4 text-base text-soft">These open in a new tab, so your check keeps running here.</p>
      </section>
    </div>
  );
}
