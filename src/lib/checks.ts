"use client";

import { useSyncExternalStore } from "react";
import { cleanRun, isSentence, STRONG, type Advice, type Check, type Evidence, type Idea } from "./engine";
import { cleanKeywords, combine, plainKeywords, type Read } from "./keywords";
import { cleanFound, cleanGoogle, cleanPrices, cleanTrend } from "./research";
import { clearSaved, ideaNow, importRuns, saveCheck, whenReady } from "./store";
import { accountsOn, loggedIn, needLogin } from "./login";
import { track } from "./track";
import { writeReport } from "./fullreport";
import { readSignals } from "./signals";

// Talks to the Chrome extension (bridge.js there) and to the quick check on our server.
// Lives outside the page component, so a scan keeps going when you open another idea.
type State = { phone: boolean; extension: boolean; old: boolean; many: boolean; pricing: boolean; // pricing: it can read competitors' websites. old: the extension was loaded before it could send its research. many: it can search ten keywords for one idea
  sent: { checked: number; found: number; added: number } | "none" | "slow" | null; getting: boolean;
  list: Record<string, string> | null; listNote: string; // a list of keywords being scanned, and what it said at the end
  busy: string | null; steps: Record<string, string>; message: { id: string; text: string } | null;
  // "view" is the idea whose progress screen is open, and "asked" one that is waiting to start.
  view: string | null; asked: string | null; full: boolean; live: boolean; done: string[]; chosen: string[]; startedAt: number };
const initial: State = { phone: false, extension: false, old: false, many: false, pricing: false, chosen: [], sent: null, getting: false, list: null, listNote: "", busy: null, steps: {}, message: null, view: null, asked: null, full: false, live: false, done: [], startedAt: 0 };
let state = initial;
const listeners = new Set<() => void>();
function set(change: Partial<State>) { state = { ...state, ...change }; listeners.forEach(l => l()); }

const NAMES: Record<string, string> = { facebook: "Facebook ads", search: "Google Search", trend: "Google Trends", prices: "Competitors' prices" };
let scan: { id: string; check: Check; evidence?: Evidence; list: string[]; read: Record<string, Read> } | null = null;
const send = (message: object) => window.postMessage({ to: "ideacheck-extension", ...message }, location.origin);

// Scanning a list from the website needs version 1.5 or newer.
const recent = (version: string, least = 5) => { const [a, b = 0] = version.split(".").map(Number); return a > 1 || (a === 1 && b >= least); };
const resultOf = (e: Evidence) => (!e.sellers ? "none" : e.score >= STRONG ? "go" : "weak");
const texts = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map(x => x.slice(0, 100)).slice(0, 6) : []);
function receive(event: MessageEvent) {
  if (event.source !== window || event.origin !== location.origin || event.data?.from !== "ideacheck-extension") return;
  const m = event.data;
  if (m.type === "ready") { if (!state.extension) track("extension"); set({ extension: true, old: !recent(String(m.version ?? "")), many: recent(String(m.version ?? ""), 8), pricing: recent(String(m.version ?? ""), 9) }); return; }
  if (m.type === "research") { void takeResearch(m); return; }
  if (m.type === "list-status" && NAMES[m.kind]) { const steps = { ...state.list }; delete steps.start; set({ list: { ...steps, [m.kind]: `${NAMES[m.kind]}: ${String(m.text).slice(0, 300)}` }, listNote: "" }); return; }
  if (m.type === "list-end") {
    const ran = Boolean(state.list && !state.list.start);
    set({ list: null, listNote: m.error ? String(m.error).slice(0, 300) : (Array.isArray(m.notes) ? m.notes as unknown[] : []).map(n => String(n).slice(0, 300)).slice(0, 3).join(" ") });
    if (ran || !m.error) askResearch();
    return;
  }
  if (!scan) return;
  if (m.type === "status" && NAMES[m.kind]) set({ steps: { ...state.steps, [m.kind]: `${NAMES[m.kind]}: ${String(m.text).slice(0, 300)}` } });
  if (m.type === "done" && NAMES[m.kind] && !state.done.includes(m.kind)) set({ done: [...state.done, m.kind] });
  if (m.type === "part") {
    const words = typeof m.words === "string" && scan.list.includes(m.words) ? m.words : scan.list[0], read = (scan.read[words] ??= {});
    if (m.facebook) read.run = cleanRun(m.facebook);
    if (m.trend) read.trend = cleanTrend(m.trend);
    if (m.search) read.google = cleanGoogle(m.search);
    const { evidence, google, trend, keywords } = combine(scan.list, scan.read);
    if (evidence) scan.evidence = evidence;
    scan.check = { ...scan.check, google, trend, found: Boolean(evidence?.sellers), ...(scan.list.length > 1 && { keywords }) };
    if (!scan.evidence) clearSaved(scan.id); // a score from our saved research must not look like a result of this scan
    saveCheck(scan.id, scan.check, evidence);
    if (!m.list) set({ done: [...state.done, ...["facebook", "search", "trend"].filter(kind => m[kind])] }); // an older extension reads each place once
  }
  if (m.type === "prices") { scan.check = { ...scan.check, prices: cleanPrices(m.sites) }; saveCheck(scan.id, scan.check); }
  if (m.type === "end") {
    const missing = texts(m.missing);
    const text = m.error ? String(m.error) : missing.length ? `Couldn't read ${missing.join(" or ")}. You can scan again.` : "";
    if (!scan.evidence) {
      const said = /not read \((.*)\)/.exec(state.steps.facebook ?? "")?.[1];
      saveCheck(scan.id, { ...scan.check, why: said || text || "The scan stopped before Facebook was read" });
    }
    track("check_done", !scan.evidence ? "failed" : resultOf(scan.evidence));
    if (scan.evidence || scan.check.google?.results?.length) void writeReport(scan.id, true); // before "busy" ends, so the progress screen waits for it
    set({ busy: null, steps: {}, message: text ? { id: scan.id, text } : null });
    scan = null;
  }
}
// Brings in all the research saved in the extension. It answers with a "research" message.
let waiting: ReturnType<typeof setTimeout> | undefined;
export function askResearch() {
  clearTimeout(waiting);
  set({ sent: null, getting: true });
  waiting = setTimeout(() => set({ sent: "slow", getting: false }), 8000);
  send({ type: "give" });
}
async function takeResearch(m: { runs?: unknown; found?: unknown }) {
  if (!waiting) return; // we didn't ask
  clearTimeout(waiting); waiting = undefined;
  await whenReady();
  const runs = (Array.isArray(m.runs) ? m.runs : []).filter(r => r && typeof r === "object").map(cleanRun).filter(r => r.keyword), found = cleanFound(m.found);
  set({ getting: false, sent: runs.length ? importRuns(runs, found) : "none" });
}
// Phones and tablets can't run the extension.
const onPhone = () => /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
// True when the idea has data from the extension. AI research opens then, or after a quick check on a phone.
export const scanned = ({ check, evidence }: Pick<Idea, "check" | "evidence">) => (check ? check.kind === "live" : Boolean(evidence));
export const aiOpen = (idea: Idea, phone: boolean) => scanned(idea) || (phone && Boolean(idea.check));
function subscribe(listener: () => void) {
  if (!listeners.size) { state = { ...state, phone: onPhone() }; window.addEventListener("message", receive); send({ type: "ping" }); }
  listeners.add(listener);
  return () => { listeners.delete(listener); }; // keep receiving: a scan may still be running
}
export const useChecks = () => useSyncExternalStore(subscribe, () => state, () => initial);

// Opens the progress screen for an idea. The screen starts the check itself (components/Checking.tsx).
// Every idea starts with the quick check, which needs no account. "full" is the scan with the extension, which does.
export const askCheck = (id: string, full = false) => { if (!(full && needLogin(id))) set(state.busy === id ? { view: id } : { view: id, asked: id, full, live: full, done: [], steps: {} }); };
export const closeCheck = () => set({ view: null, asked: null });

// AI turns the idea into ten keywords. When it can't, we add a few plain words ourselves.
async function chooseKeywords(idea: Idea, own: string): Promise<{ list: string[]; plain: boolean }> {
  try {
    const res = await fetch("/api/keywords", { method: "POST", signal: AbortSignal.timeout(30_000), headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idea: `${idea.base}\n${idea.notes}`.trim().slice(0, 900) }) });
    const list = res.ok ? cleanKeywords((await res.json() as { words: string[] }).words) : [];
    if (list.length > 2) return { list, plain: false };
  } catch { /* the plain list is used */ }
  return { list: plainKeywords(own), plain: true };
}
// "words" is what to search for: the keywords the person chose, or a few words from the idea for AI to work with.
export async function startScan(id: string, words: string | string[]) {
  const idea = ideaNow(id);
  if (state.busy || !idea) return;
  set({ busy: id, steps: { start: state.many ? "Choosing the keywords…" : "Starting…" }, message: null, asked: null, live: true, done: [], chosen: [], startedAt: Date.now() });
  track("check_start", "Fresh scan");
  const typed = Array.isArray(words) ? cleanKeywords(words) : [], own = typed[0] ?? cleanKeywords([words].flat())[0] ?? idea.base.slice(0, 60);
  const { list, plain } = !state.many ? { list: [own], plain: false } : typed.length ? { list: typed, plain: false } : await chooseKeywords(idea, own);
  if (!list.length) list.push(own);
  scan = { id, list, read: {}, check: { kind: "live", words: list[0], at: new Date().toISOString(), found: false, ...(list.length > 1 && { keywords: combine(list, {}).keywords, ...(plain && { plain }) }) } };
  set({ steps: { start: "Starting…" }, chosen: list });
  send({ type: "scan", words: list[0], more: list.slice(1) });
  void readSignals(idea, list[0]);
}

// Scans a list of keywords. The extension saves each one, and at the end the website fetches them all.
export function startList(words: string[], again: boolean) {
  if (state.busy || state.list) return;
  set({ list: { start: "Starting…" }, listNote: "", sent: null });
  track("check_start", "Keyword list");
  send({ type: "list", words, again });
}
export const canScan = () => !accountsOn || loggedIn();
export const forgetSent = () => set({ sent: null });

export const finishScan = () => send({ type: "stop" });

export async function quickCheck(id: string, idea: string, keepEvidence: boolean) {
  if (state.busy) return;
  set({ busy: id, steps: { start: "Looking in our saved research…" }, message: null, asked: null, live: false, done: [], startedAt: Date.now() });
  track("check_start", "Quick check");
  let text = "";
  try {
    const res = await fetch("/api/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idea, phone: state.phone }) });
    const answer = await res.json() as { error?: string; locked?: boolean; seen: number; at: string; topic: { base: string; evidence: Evidence } | null; advice: Advice | null };
    if (!res.ok) throw new Error(answer.error);
    if (answer.locked) {
      track("check_done", answer.topic ? `locked:${answer.topic.base}` : "none");
      saveCheck(id, { kind: "saved", words: answer.topic?.base ?? idea, at: answer.at, found: Boolean(answer.topic), locked: true, seen: answer.seen });
      set({ busy: null, steps: {}, message: null });
      return;
    }
    const data = answer;
    // The name of our own subject, not what the person typed.
    track("check_done", data.topic ? `${resultOf(data.topic.evidence)}:${data.topic.base}` : "none");
    const check: Check = { kind: "saved", words: data.topic?.base ?? idea, at: data.at, found: Boolean(data.topic), ...(data.advice && { advice: data.advice }) };
    // Evidence you collected yourself is newer and about your exact words, so our saved research doesn't replace it.
    if (keepEvidence) text = data.topic ? `Our saved research on "${data.topic.base}" gives ${data.topic.evidence.score} of 100. Your own evidence below is kept.` : "We have no saved research on this. Your own evidence below is kept.";
    else saveCheck(id, check, data.topic?.evidence);
  } catch (error) {
    track("check_done", "failed");
    text = error instanceof Error && error.message && !(error instanceof TypeError) && !(error instanceof SyntaxError) ? error.message : "The check didn't work. Look at your internet connection and try again.";
  }
  set({ busy: null, steps: {}, message: text ? { id, text } : null });
}

const SKIP = new Set("a an the i we my our and or for of to in on with that who from by is are be can it this want sell selling start make online people".split(" "));
// Long sentences find nothing in a search box, so suggest the few words that matter.
export const searchWords = (base: string) =>
  (isSentence(base) ? base.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ").split(/\s+/).filter(w => w && !SKIP.has(w)).slice(0, 3).join(" ") : base).slice(0, 80);

// Words the person typed that our closest subject doesn't have, so the report can say what the score leaves out.
export function uncovered(base: string, words: string): string[] {
  const list = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ").split(/\s+/).filter(w => w.length > 2 && !SKIP.has(w));
  const known = list(words);
  return [...new Set(list(base))].filter(w => !known.some(k => k.startsWith(w.slice(0, 4)) || w.startsWith(k.slice(0, 4)))).slice(0, 4);
}
