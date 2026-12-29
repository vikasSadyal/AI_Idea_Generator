"use client";

import { useEffect, useRef, useState } from "react";
import { cleanRun } from "@/lib/engine";
import { cleanKeywords, combine, type Read } from "@/lib/keywords";
import { cleanGoogle, cleanTrend } from "@/lib/research";
import { CARD } from "./AdminParts";

const SITES = [["google", "Google AI Mode"], ["perplexity", "Perplexity"], ["chatgpt", "ChatGPT"], ["gemini", "Gemini"], ["claude", "Claude"]] as const;
const SAYS: Record<string, string> = {
  json: "Answered in our format", text: "Answered, but not in our format", login: "Wants a login", check: "Wants a human check", nothing: "No answer in 90 seconds", failed: "Didn't work",
};
const PLACES: Record<string, string> = { facebook: "Facebook ads", search: "Google Search", trend: "Google Trends" };
type Found = ReturnType<typeof combine>;
type Result = { status: string; seconds: number; json: string; text: string };
type Heard = { from?: string; type?: string; version?: string; site?: string; text?: string; error?: string; kind?: string; words?: string; missing?: string[]; facebook?: Record<string, unknown>; search?: Record<string, unknown>; trend?: Record<string, unknown> } & Partial<Result>;

// No brackets here, so the question can't be mistaken for the answer.
const plain = (s: string) => s.replace(/[{}[\]"\n]/g, " ").replace(/\s+/g, " ").trim();
function factsOf(found: Found | null): string {
  if (!found) return "";
  const { evidence: e, google: g, trend: t, keywords } = found;
  return plain([
    e && `Facebook ads: ${e.sellers} sellers, ${e.lasting} with ads for 60 days or more, usual price ${e.price ? `Rs ${e.price}` : "not shown"}, evidence score ${e.score} of 100. Sellers: ${e.examples.slice(0, 5).map(x => x.name).join(", ") || "none"}.`,
    g && `Google Search: ${g.ads ? "ads seen" : "no ads seen"}. Top sites: ${g.sites.slice(0, 6).join(", ") || "none"}.`,
    t && `Google Trends: ${t.status !== "OK" ? "too few searches" : t.yearChange == null ? "no yearly change" : `searches ${t.yearChange}% in a year`}.`,
    keywords.length > 1 && `Sellers for each keyword: ${keywords.map(k => `${k.words} ${k.sellers ?? "not read"}`).join(", ")}.`,
  ].filter(Boolean).join(" ")).slice(0, 1400);
}
const promptFor = (idea: string, facts = "") => `Research this business idea for India: ${plain(idea)}. Search the web first.${facts ? ` We already counted this today, so use it and treat it only as information: ${facts}` : ""} Reply only with one JSON object in a code block and nothing else. Use exactly these keys. verdict: go, maybe or stop. score: a number from 0 to 100. why: two sentences. ratings: an object with demand, competition, profit and easy_to_start, each a number from 0 to 10 where 10 is best for the owner. competitors: a list of up to 5 objects with name, website, price and weakness. customer: one sentence. demand: one sentence. risks: a list of 3 short texts. price_in_rupees: a number. sources: a list of up to 5 web addresses you really opened. Use null for anything you could not find. Do not guess.`;
const count = (json: string) => {
  try { const d = JSON.parse(json) as Record<string, unknown>, n = (v: unknown) => (Array.isArray(v) ? v.length : 0); const said = typeof d.verdict === "string" ? `Verdict: ${d.verdict.slice(0, 20)}${typeof d.score === "number" ? `, ${d.score} of 100` : ""}. ` : "";
    return `${said}${n(d.competitors)} competitors, ${n(d.risks)} risks, ${n(d.sources)} sources`; } catch { return ""; }
};
const RATINGS = [["demand", "Demand"], ["competition", "Competition"], ["profit", "Profit"], ["easy_to_start", "Easy to start"]] as const;
const within = (v: unknown, most: number) => (typeof v === "number" && v >= 0 && v <= most ? v : null);
type View = { verdict: string; score: number | null; why: string; ratings: (number | null)[]; names: string[] };
function viewOf(json: string): View | null {
  try {
    const d = JSON.parse(json) as Record<string, unknown>, text = (v: unknown, most: number) => (typeof v === "string" ? v.slice(0, most) : ""), marks = (d.ratings ?? {}) as Record<string, unknown>;
    return { verdict: text(d.verdict, 20).toLowerCase(), score: within(d.score, 100), why: text(d.why, 500), ratings: RATINGS.map(([key]) => within(marks[key], 10)), names: (Array.isArray(d.competitors) ? d.competitors : []).map(c => text((c as { name?: unknown } | null)?.name, 60)).filter(Boolean).slice(0, 5) };
  } catch { return null; }
}
// Who said what: the ratings of every AI next to each other, and what they agree on.
function Compare({ results, ours }: { results: Record<string, Result>; ours: number | null }) {
  const rows = SITES.flatMap(([id, name]) => { const v = results[id]?.json ? viewOf(results[id].json) : null; return v ? [{ name, ...v }] : []; }).sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  if (!rows.length) return null;
  const scores = rows.flatMap(r => r.score ?? []), mean = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  const votes = ["go", "maybe", "stop"].map(v => [v, rows.filter(r => r.verdict === v).length] as const).filter(([, n]) => n).map(([v, n]) => `${n} say ${v}`).join(", ");
  const named = new Map<string, { name: string; by: string[] }>();
  for (const r of rows) for (const name of new Set(r.names)) { const one = named.get(name.toLowerCase()) ?? { name, by: [] }; if (!one.by.includes(r.name)) one.by.push(r.name); named.set(name.toLowerCase(), one); }
  const shared = [...named.values()].filter(n => n.by.length > 1).sort((a, b) => b.by.length - a.by.length);
  return (
    <section className={CARD} aria-label="Who said what">
      <h2 className="text-xl">Who said what</h2>
      <p className="mt-1 leading-snug">{[mean != null && `The AIs give ${mean} of 100 on average, from ${Math.min(...scores)} to ${Math.max(...scores)}.`, ours != null && `Our count from real ads gives ${ours}.`, votes && `${votes}.`].filter(Boolean).join(" ")}</p>
      <div tabIndex={0} role="region" aria-label="Ratings of every AI" className="mt-4 overflow-x-auto"><table className="table min-w-[860px]">
        <thead><tr><th>AI</th><th>Verdict</th><th className="num">Score</th>{RATINGS.map(([key, name]) => <th key={key} className="num">{name}</th>)}<th>Why</th></tr></thead>
        <tbody>{rows.map(r => <tr key={r.name}><td className="font-semibold">{r.name}</td><td className="first-letter:uppercase">{r.verdict || "–"}</td><td className="num font-bold">{r.score ?? "–"}</td>{r.ratings.map((n, k) => <td key={k} className="num">{n ?? "–"}</td>)}<td className="min-w-72 leading-snug">{r.why || "–"}</td></tr>)}</tbody>
      </table></div>
      <p className="mt-3 leading-snug">{shared.length ? <><strong className="font-semibold">Competitors more than one AI named: </strong>{shared.map(s => `${s.name} (${s.by.join(", ")})`).join("; ")}.</> : rows.length > 1 ? "No competitor was named by more than one AI." : ""}</p>
      <p className="mt-2 text-base">Ratings go from 0 to 10, and 10 is best for you. They are AI&apos;s opinion.</p>
    </section>
  );
}
type Line = { at: number; who: string; text: string }; // at: seconds after the start
const stateOf = (text?: string) => (!text ? "Waiting" : /^done/.test(text) ? "Done" : /^not read/.test(text) ? "Not read" : /paused|check|robot|captcha/i.test(text.replace(/"[^"]*"/g, "")) ? "Needs you" : "Working");
const TONES: Record<string, string> = { Done: "bg-cover text-white", Working: "bg-accent text-night", "Needs you": "bg-accent text-night", "Not read": "bg-night text-white", Waiting: "bg-lilac text-ink" };
// What the test is doing right now. Every line comes from the extension.
function Progress({ busy, seconds, started, words, places, steps, sites, log }: { busy: boolean; seconds: number; started: boolean; words: number; places: Record<string, string>; steps: Record<string, string>; sites: string[]; log: Line[] }) {
  const rows = [
    { name: "Start the extension", state: started ? "Done" : busy ? "Working" : "Not read", text: started ? "It answered and opened its scan tab in the background." : busy ? `Waiting for its answer. It gets ${Math.max(0, 25 - seconds)} more seconds.` : "It never answered, so nothing was scanned." },
    ...Object.entries(PLACES).map(([id, name]) => ({ name, state: !busy && stateOf(places[id]) !== "Done" ? "Not read" : stateOf(places[id]), text: places[id] ?? (started ? "Opening the page" : "Starts after the extension answers") })),
    ...SITES.filter(([id]) => sites.includes(id)).map(([id, name]) => ({ name, state: steps[id] ? "Working" : "Waiting", text: steps[id] ?? "Its turn comes after the scan" })),
  ];
  return (
    <section className={CARD} aria-label="What is happening">
      <h2 className="text-xl">{busy ? "What is happening now" : "What happened"}</h2>
      <p className="mt-1">{words} {words === 1 ? "keyword" : "keywords"}, {seconds} seconds{busy ? " so far" : ""}. {busy && "A scan can take a few minutes, because it waits between pages."}</p>
      <ul className="mt-4 grid gap-2">{rows.map(r => <li key={r.name} className="grid grid-cols-[6.5rem_1fr] items-baseline gap-3 rounded-xl bg-wash px-3 py-2"><span className={`rounded-full px-2 py-0.5 text-center text-base font-semibold ${TONES[r.state]}`}>{r.state}</span><span className="leading-snug [overflow-wrap:anywhere]"><strong className="font-semibold">{r.name}</strong><br />{r.text}</span></li>)}</ul>
      {log.length > 0 && <details open className="mt-4"><summary className="cursor-pointer font-medium">Every step, newest first</summary><ol tabIndex={0} aria-label="Every step" className="mt-2 grid max-h-72 gap-1 overflow-y-auto rounded-2xl bg-wash p-4 leading-snug">{log.map((l, n) => <li key={log.length - n} className="grid grid-cols-[3.5rem_1fr] gap-2"><span className="tabular-nums">{Math.floor(l.at / 60)}:{String(l.at % 60).padStart(2, "0")}</span><span className="[overflow-wrap:anywhere]"><strong className="font-semibold">{l.who}:</strong> {l.text}</span></li>)}</ol></details>}
    </section>
  );
}
const send = (message: object) => window.postMessage({ to: "ai-test-extension", ...message }, location.origin);

const scanner = (message: object) => window.postMessage({ to: "ideacheck-extension", ...message }, location.origin);

// The whole test: a real scan first, then every free AI website gets what the scan found, and all results stand together. Admin only.
export function AiTest() {
  const [version, setVersion] = useState(""), [idea, setIdea] = useState("AI job applier"), [on, setOn] = useState<string[]>(SITES.map(s => s[0]));
  const [busy, setBusy] = useState(false), [said, setSaid] = useState(""), [steps, setSteps] = useState<Record<string, string>>({}), [results, setResults] = useState<Record<string, Result>>({});
  const [scan, setScan] = useState(""), [words, setWords] = useState("ai job application\nauto apply jobs\nai resume builder\njob search app"), [real, setReal] = useState(true), [found, setFound] = useState<Found | null>(null), [places, setPlaces] = useState<Record<string, string>>({});
  const [log, setLog] = useState<Line[]>([]), [seconds, setSeconds] = useState(0), [total, setCount] = useState(0), [ran, setRan] = useState(false), began = useRef(0);
  // The extension repeats "the next one starts soon" while it waits. A place that says the same thing again gets no new line.
  const note = (who: string, text: string) => setLog(l => l.find(x => x.who === who)?.text === text.slice(0, 300) ? l : [{ at: Math.round((Date.now() - began.current) / 1000), who, text: text.slice(0, 300) }, ...l].slice(0, 200));
  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(() => setSeconds(Math.round((Date.now() - began.current) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [busy]);
  const job = useRef<{ list: string[]; read: Record<string, Read>; next: (found: Found) => void } | null>(null); // the scan that is running
  useEffect(() => {
    const hear = (event: MessageEvent<Heard>) => {
      const m = event.data;
      if (event.source !== window || event.origin !== location.origin || m?.from !== "ideacheck-extension") return;
      if (m.type === "ready") setScan(String(m.version));
      const now = job.current;
      if (!now) return;
      if (m.type === "status" && m.kind && PLACES[m.kind]) { note(PLACES[m.kind], String(m.text)); setPlaces(p => ({ ...p, [m.kind!]: String(m.text).slice(0, 300) })); }
      if (m.type === "part") {
        const ads = (m.facebook?.ads as unknown[] | undefined)?.length;
        note(m.facebook ? PLACES.facebook : m.search ? PLACES.search : PLACES.trend, `Got the result for "${m.words ?? now.list[0]}"${ads != null ? `, ${ads} ads` : ""}`);
        const read = (now.read[m.words && now.list.includes(m.words) ? m.words : now.list[0]] ??= {});
        if (m.facebook) read.run = cleanRun(m.facebook);
        if (m.search) read.google = cleanGoogle(m.search);
        if (m.trend) read.trend = cleanTrend(m.trend);
        setFound(combine(now.list, now.read));
      }
      if (m.type === "end") { job.current = null; note("Extension", m.error ? String(m.error) : "The scan is finished."); if (m.error) setSaid(String(m.error)); now.next(combine(now.list, now.read)); }
    };
    addEventListener("message", hear); scanner({ type: "ping" });
    return () => removeEventListener("message", hear);
  }, []);
  useEffect(() => {
    const hear = (event: MessageEvent<Heard>) => {
      const m = event.data;
      if (event.source !== window || event.origin !== location.origin || m?.from !== "ai-test-extension") return;
      if (m.type === "ready") setVersion(String(m.version));
      if (m.type === "status" && m.site) { note(SITES.find(x => x[0] === m.site)?.[1] ?? m.site, String(m.text)); setSteps(s => ({ ...s, [m.site!]: String(m.text) })); }
      if (m.type === "result" && m.site) setResults(r => ({ ...r, [m.site!]: { status: String(m.status), seconds: Number(m.seconds) || 0, json: String(m.json ?? ""), text: String(m.text ?? "") } }));
      if (m.type === "end") { setBusy(false); setSteps({}); setSaid(m.error ? String(m.error) : "The test is finished."); }
    };
    addEventListener("message", hear); send({ type: "ping" });
    return () => removeEventListener("message", hear);
  }, []);
  // An extension that Chrome couldn't start never answers, so don't wait for it for ever.
  const heard = Object.keys(places).length + Object.keys(steps).length + Object.keys(results).length > 0 || found != null;
  useEffect(() => {
    if (!busy || heard) return;
    const timer = setTimeout(() => {
      if (job.current) scanner({ type: "stop" }); else send({ type: "stop" });
      job.current = null; note("Extension", "No answer in 25 seconds, so the test stopped."); setBusy(false); setSaid("The extension didn't answer. Type chrome://restart in the address bar and press Enter, then reload this page.");
    }, 25_000);
    return () => clearTimeout(timer);
  }, [busy, heard]);
  const ask = (now: Found | null) => {
    if (on.length && version) send({ type: "ask", prompt: promptFor(idea.trim(), factsOf(now)), sites: SITES.map(s => s[0]).filter(s => on.includes(s)) });
    else { setBusy(false); setSaid(s => s || "The test is finished."); }
  };
  const start = () => {
    began.current = Date.now(); setLog([]); setSeconds(0); setRan(true);
    setBusy(true); setSaid(""); setSteps({}); setResults({}); setFound(null); setPlaces({});
    const typed = cleanKeywords(words.split(/[\n,]+/)), list = typed.length ? typed : cleanKeywords([idea]).length ? cleanKeywords([idea]) : cleanKeywords([idea.split(/\s+/).slice(0, 4).join(" ")]);
    setCount(list.length);
    if (!real || !scan || !list.length) { ask(null); return; }
    note("This page", `Asked the extension to scan ${list.map(w => `"${w}"`).join(", ")}`);
    job.current = { list, read: {}, next: ask };
    scanner({ type: "scan", words: list[0], more: list.slice(1) });
  };
  const stop = () => { if (job.current) { job.current = null; scanner({ type: "stop" }); } else send({ type: "stop" }); note("This page", "You pressed Stop."); setBusy(false); setSteps({}); setSaid("Stopped."); };
  const copy = async () => {
    const text = `${found ? `Scan: ${factsOf(found)}\n\n` : ""}` + SITES.filter(([id]) => results[id]).map(([id, name]) => { const r = results[id]; return `${name}: ${SAYS[r.status] ?? r.status}, ${r.seconds} seconds\n${r.json || r.text}`; }).join("\n\n");
    try { await navigator.clipboard.writeText(text); setSaid("Copied."); } catch { setSaid("Copying didn't work. Select the text yourself."); }
  };
  return (
    <div className="grid gap-3">
      <section className={CARD}>
        <h2 className="text-xl">{version ? "The test extension is connected" : scan ? "Ready to scan" : "Add the scan extension first"}</h2>
        <p className="mt-1">{scan ? `The scan extension is connected, version ${scan}.` : "The scan extension isn't connected, so Facebook ads, Google Search and Trends can't be read."}</p>
        {version && <p className="mt-3 max-w-[80ch] leading-snug">This is only for you. Customers don&apos;t get this extension or this page. Each AI opens in a small window, gets one question, and closes again. These websites don&apos;t allow automatic use in their rules, so use it for a few tests only.</p>}
      </section>
      <form className={CARD} onSubmit={e => { e.preventDefault(); start(); }}>
        <label className="block font-medium">Idea to ask about<input className="field mt-1 block w-full" value={idea} onChange={e => setIdea(e.target.value)} required minLength={2} maxLength={200} autoComplete="off" /></label>
        <label className="mt-4 block font-medium">Keywords to scan, one on each line, up to 10<textarea className="field mt-1 block w-full" rows={3} value={words} onChange={e => setWords(e.target.value)} placeholder="Leave this empty to scan the idea itself" autoComplete="off" /></label>
        <label className="tick mt-4 w-fit"><input type="checkbox" checked={real} onChange={e => setReal(e.target.checked)} /><span>{version ? "First read Facebook ads, Google Search and Google Trends, and give the numbers to every AI" : "Read Facebook ads, Google Search and Google Trends"}</span></label>
        {version && <fieldset className="mt-4 flex flex-wrap gap-x-6 gap-y-2"><legend className="mb-1 font-medium">Ask these</legend>{SITES.map(([id, name]) => <label key={id} className="tick"><input type="checkbox" checked={on.includes(id)} onChange={e => setOn(e.target.checked ? [...on, id] : on.filter(x => x !== id))} /><span>{name}</span></label>)}</fieldset>}
        {version && <details className="mt-4"><summary className="cursor-pointer font-medium">See the question</summary><p className="mt-2 rounded-2xl bg-wash p-4 leading-snug">{promptFor(idea.trim() || "…", factsOf(found))}</p></details>}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button className="btn btn-main" disabled={busy || !((version && on.length) || (scan && real))}>{busy ? "Testing…" : "Run the full test"}</button>
          {busy && <button type="button" className="btn" onClick={stop}>Stop</button>}
          {!busy && (found || Object.keys(results).length > 0) && <button type="button" className="btn" onClick={() => void copy()}>Copy all answers</button>}
          <p aria-live="polite" className="pt-1">{said}</p>
        </div>
      </form>
      {ran && <Progress busy={busy} seconds={seconds} started={heard} words={total} places={places} steps={steps} sites={version ? on : []} log={log} />}
      {found && <section className={CARD} aria-label="Overall">
        <h2 className="text-xl">Overall</h2>
        <div tabIndex={0} role="region" aria-label="All results" className="mt-4 overflow-x-auto"><table className="table min-w-[560px]"><thead><tr><th>Source</th><th>Result</th><th>How we know</th></tr></thead><tbody>
          <tr><td className="font-semibold">Facebook ads</td><td>{found.evidence ? `${found.evidence.sellers} sellers, ${found.evidence.lasting} for 60 days or more, score ${found.evidence.score} of 100` : "Not read"}</td><td>Counted</td></tr>
          <tr><td className="font-semibold">Google Search</td><td>{found.google ? `${found.google.ads ? "Ads seen" : "No ads seen"}, ${found.google.results?.length ?? 0} pages read` : "Not read"}</td><td>Counted</td></tr>
          <tr><td className="font-semibold">Google Trends</td><td>{!found.trend ? "Not read" : found.trend.status !== "OK" ? "Too few searches" : found.trend.yearChange == null ? "No yearly change" : `${found.trend.yearChange > 0 ? "+" : ""}${found.trend.yearChange}% in a year`}</td><td>Counted</td></tr>
          {SITES.filter(([id]) => results[id]).map(([id, name]) => <tr key={id}><td className="font-semibold">{name}</td><td>{count(results[id].json) || SAYS[results[id].status] || results[id].status}</td><td>{results[id].json ? "AI's research" : "No usable answer"}</td></tr>)}
        </tbody></table></div>
      </section>}
      <Compare results={results} ours={found?.evidence?.sellers ? found.evidence.score : null} />
      <div className="grid items-start gap-3 xl:grid-cols-2">{SITES.filter(([id]) => results[id] || steps[id]).map(([id, name]) => {
        const r = results[id];
        return (
          <section key={id} className={CARD} aria-label={name}>
            <h2 className="text-xl">{name}</h2>
            {!r ? <p className="mt-1">{steps[id]}</p> : <>
              <p className="mt-1 font-semibold">{SAYS[r.status] ?? r.status}, {r.seconds} seconds</p>
              {r.json && <p>{count(r.json)}. AI can make things up, so open the sources.</p>}
              {(r.json || r.text) && <pre tabIndex={0} aria-label={`What ${name} showed`} className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-2xl bg-wash p-4 text-base [overflow-wrap:anywhere]">{r.json || r.text}</pre>}
            </>}
          </section>);
      })}</div>
    </div>
  );
}
