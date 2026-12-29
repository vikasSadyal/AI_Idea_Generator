"use client";

import Link from "next/link";
import { useState } from "react";
import { STRONG, type Idea } from "@/lib/engine";
import { cleanKeywords, KEYWORDS_MOST } from "@/lib/keywords";
import { finishScan, quickCheck, scanned, searchWords, startScan, useChecks } from "@/lib/checks";

const date = (at: string) => new Date(at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export function CheckIdea({ idea }: { idea: Idea }) {
  const { extension, many, busy, steps, message } = useChecks();
  const [words, setWords] = useState(() => searchWords(idea.base));
  const { check } = idea, had = check?.keywords?.map(k => k.words).join("\n") ?? "";
  const [own, setOwn] = useState<string | null>(null), text = own ?? had, chosen = cleanKeywords(text.split(/[\n,]+/)); // the list of the last scan, until the person changes it
  const mine = busy === idea.id;
  const quick = () => quickCheck(idea.id, idea.base, scanned(idea));
  return (
    <section className="min-w-0 rounded-3xl bg-paper p-5 lift" aria-label="Check this idea">
      <h3 className="text-xl">{check ? "Check it again" : "Check this idea"}</h3>
      {extension && many && (
        <form className="mt-3" onSubmit={e => { e.preventDefault(); void startScan(idea.id, chosen.length ? chosen : words); }}>
          <label className="block font-medium">Words to search
            <textarea className="field mt-1 block w-full" rows={text ? 10 : 3} value={text} onChange={e => setOwn(e.target.value)} placeholder="Leave this empty and AI chooses 10 keywords" autoComplete="off" />
          </label>
          <p className="mt-1">One keyword on each line, up to {KEYWORDS_MOST}.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button className="btn btn-accent" disabled={Boolean(busy)}>{mine ? "Checking…" : chosen.length ? `Scan ${chosen.length} ${chosen.length === 1 ? "keyword" : "keywords"}` : "Scan now"}</button>
            {text && <button type="button" className="btn" disabled={Boolean(busy)} onClick={() => setOwn("")}>Let AI choose new ones</button>}
          </div>
        </form>
      )}
      {extension && !many && (
        <form className="mt-3 flex flex-wrap items-end gap-3" onSubmit={e => { e.preventDefault(); if (words.trim()) void startScan(idea.id, words.trim()); }}>
          <label className="min-w-48 flex-1 font-medium">Words to search
            <input className="field mt-1 block w-full" value={words} onChange={e => setWords(e.target.value)} required minLength={2} maxLength={80} autoComplete="off" />
          </label>
          <button className="btn btn-accent" disabled={Boolean(busy)}>{mine ? "Checking…" : "Scan now"}</button>
        </form>
      )}
      <p className="mt-3 text-soft">
        {extension ? "Facebook, Google and Google Trends are read in background tabs for a few minutes. The tabs close by themselves." : <>
          <span className="md:hidden">This compares your idea with ads we have already researched. For a fresh scan, open AI Idea Generator in Chrome on a computer.</span>
          <span className="max-md:hidden">For a fresh scan of Facebook, Google and Google Trends, <Link href="/extension" className="underline">add our Chrome extension</Link> and reload this page. Or compare your idea with ads we have already researched.</span>
        </>}
      </p>
      <button type="button" onClick={quick} disabled={Boolean(busy)} className={`btn mt-3 ${extension ? "" : "btn-accent"}`}>{mine && !extension ? "Checking…" : "Quick check"}</button>
      <div aria-live="polite">
        {mine && <ul className="mt-4 grid gap-1">{Object.entries(steps).filter(([kind], _, all) => kind !== "start" || all.length === 1).map(([kind, text]) => <li key={kind}>{text}</li>)}</ul>}
        {mine && Object.values(steps).some(text => text.includes("PAUSED")) && <button type="button" onClick={finishScan} className="btn mt-3">Finish without it</button>}
        {busy && !mine && <p className="mt-3 text-soft">Another idea is being checked. You can check this one when it finishes.</p>}
        {message?.id === idea.id && <p className="mt-4 font-medium">{message.text}</p>}
      </div>
    </section>
  );
}

export function CheckResult({ idea }: { idea: Idea }) {
  const { check, evidence } = idea;
  if (!check) return null;
  const { trend, google, advice } = check;
  const change = trend?.yearChange;
  return (
    <section className="min-w-0 rounded-3xl bg-paper p-5 lift" aria-label="What the check found">
      {check.found && evidence ? (
        <p className="text-xl font-bold">{evidence.score >= STRONG ? "Strong" : "Weak"} evidence, {evidence.score} of 100. {evidence.lasting} of {evidence.sellers} sellers have advertised for 60 days or more.</p>
      ) : (
        <p className="text-xl font-bold">{check.kind === "live" ? evidence ? "No related sellers found in the Facebook ads we read." : "Facebook ads couldn't be read this time." : "We haven't researched this idea yet."}</p>
      )}
      <p className="mt-1 text-soft">
        {check.kind === "live" ? `Scanned for "${check.words}"${check.keywords ? ` and ${check.keywords.length - 1} more keywords` : ""} on ${date(check.at)}.`
          : check.found ? `From our saved research on "${check.words}", ${date(check.at)}. It is the closest subject we have, not a fresh scan.`
          : "That doesn't mean the idea is weak. Scan it with our Chrome extension on a computer to find out."}
      </p>
      {(trend || google) && (
        <ul className="mt-4 grid gap-1.5">
          {trend && <li><strong>Google Trends:</strong> {trend.status !== "OK" ? "too few searches to show a trend" : change == null ? "people search for this, but there is no yearly change to show" : change > 0 ? `searches are up ${change}% in a year` : change < 0 ? `searches are down ${-change}% in a year` : "searches are the same as last year"}</li>}
          {google && <li><strong>Google Search:</strong> {google.ads ? "businesses pay for ads on these words" : "no ads seen"}{google.sites.length > 0 && `. Top sites: ${google.sites.join(", ")}`}</li>}
        </ul>
      )}
      {advice && (
        <div className="mt-5 border-t border-line pt-4">
          <h3 className="text-xl">What this means</h3>
          <p className="mt-1 max-w-[68ch]">{advice.summary}</p>
          {advice.risks.length > 0 && <><p className="mt-3 font-semibold">Risks</p><ul className="list-disc pl-5">{advice.risks.map(r => <li key={r}>{r}</li>)}</ul></>}
          {advice.next && <><p className="mt-3 font-semibold">Test it this week</p><p className="max-w-[68ch]">{advice.next}</p></>}
          <p className="mt-3 text-base text-soft">Written by AI{check.found ? " from the numbers above" : " as an opinion, without research"}. It can be wrong.</p>
        </div>
      )}
    </section>
  );
}
