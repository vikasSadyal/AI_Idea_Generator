"use client";

import { useSyncExternalStore } from "react";
import type { Deep, More } from "./deep";
import type { Idea } from "./engine";
import { readSignals, signalLines } from "./signals";
import { changeIdea, ideaNow, languageNow } from "./store";
import { factsOf } from "./tools";
import { track } from "./track";

export type Model = { id: string; name: string; web: boolean };
let known: Promise<Model[]> | undefined;
export const models = () => (known ??= fetch("/api/write").then(r => r.json() as Promise<{ models: Model[] }>).then(d => d.models).catch(() => { known = undefined; return []; }));

// Writes the whole report: live facts first, then both halves by AI at the same time.
// It lives outside the page, so it goes on when you open another idea, and the scan screen can wait for it.
type Job = { busy: boolean; said: string; login?: boolean };
let jobs: Record<string, Job> = {};
const listeners = new Set<() => void>(), tried = new Set<string>(), spare = new Map<string, { at: string; more: More }>();
const set = (id: string, job: Job) => { jobs = { ...jobs, [id]: job }; listeners.forEach(l => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const none: Record<string, Job> = {}, idle: Job = { busy: false, said: "" };
export const useReport = (id: string) => useSyncExternalStore(subscribe, () => jobs, () => none)[id] ?? idle;

export const isOld = ({ deep, check }: Pick<Idea, "deep" | "check">) => Boolean(deep && check && deep.at < check.at);
export const isWhole = (i: Pick<Idea, "deep" | "check">) => Boolean(i.deep?.more && !isOld(i));

async function half<T>(body: object, good: (d: T) => boolean): Promise<{ data?: T; said: string; login?: boolean }> {
  let said = "That didn't work. Try again.";
  for (let turn = 0; turn < 2; turn++) { // AI is sometimes busy for a moment
    try {
      const res = await fetch("/api/write", { method: "POST", signal: AbortSignal.timeout(150_000), headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }), data = await res.json() as T & { error?: string };
      if (res.ok && good(data)) return { data, said: "" };
      said = data.error ?? said;
      if (res.status === 401) return { said, login: true };
      if (res.status < 500 || res.status === 503) return { said };
    } catch { said = "That didn't work. Look at your internet connection and try again."; }
    if (!turn) await new Promise(done => setTimeout(done, 3000));
  }
  return { said };
}

// AI's guesses go straight into the money and market sums, so nobody has to press a button.
// A number the person typed stays. An older guess is replaced by the new one.
function guesses(idea: Idea, old?: Deep | null): Partial<Idea> {
  const d = idea.deep, m = d?.more, was = old?.more, { people, fit, share } = m?.market ?? { people: 0, fit: 0, share: 0 }, { market, money } = idea, out: Partial<Idea> = {};
  const same = (a: object, b?: object | null) => Boolean(b) && Object.entries(a).every(([k, v]) => (b as Record<string, unknown>)[k] === v);
  if (people && fit && share && (!market?.people || same(market, was?.market))) out.market = { people, fit, share };
  if (m?.money && (!money?.ad || same(money, was?.money))) out.money = m.money;
  if (d?.price && (!Number(idea.price) || (old?.price && Number(idea.price) === old.price.fair))) out.price = String(d.price.fair);
  return out;
}
const filled = new Set<string>();

// "again" writes everything new. Otherwise only the half that is missing is asked for.
export async function writeReport(id: string, again = false) {
  if (jobs[id]?.busy || !ideaNow(id)) return;
  tried.add(id); set(id, { busy: true, said: "" });
  if (!(await models()).length) { set(id, idle); return; }
  const live = await readSignals(ideaNow(id)!), idea = ideaNow(id);
  if (!idea) { set(id, idle); return; }
  track("ai", "Full report");
  const language = languageNow(), facts = factsOf(idea.deep?.price && Number(idea.price) === idea.deep.price.fair ? { ...idea, price: "" } : idea), body = { language, facts: { ...facts, research: [...facts.research, ...signalLines(live)] } }, checked = idea.check?.at ?? "";
  const keep = !again && idea.deep && !isOld(idea) ? idea.deep : null, kept = !again && spare.get(id)?.at === checked ? spare.get(id)!.more : null;
  let first = keep, more = keep?.more ?? kept;
  const save = () => {
    const now = ideaNow(id);
    if (!first || !now) return;
    const deep = { ...first, ...(more ? { more } : {}) };
    changeIdea(id, { deep, ...guesses({ ...now, deep }, idea.deep) });
  };
  const [one, two] = await Promise.all([
    first ? null : half<Deep>({ ...body, tool: "full" }, d => Boolean(d.bottom)).then(r => { if (r.data) { first = { ...r.data, language, at: new Date().toISOString() }; save(); } return r; }),
    more ? null : half<More>({ ...body, tool: "more" }, d => Array.isArray(d.tests)).then(r => { if (r.data) { more = r.data; save(); } return r; }),
  ]);
  if (more && !first) spare.set(id, { at: checked, more }); else spare.delete(id);
  set(id, { busy: false, said: one?.said || two?.said || "", login: one?.login || two?.login });
}
// Once for each idea and visit, when its scan has no whole report yet.
export function writeOnce(idea: Idea) {
  if (!isWhole(idea)) { if (!tried.has(idea.id)) void writeReport(idea.id); return; }
  if (filled.has(idea.id)) return;
  filled.add(idea.id); // reports written before the guesses were filled in by themselves
  const add = guesses(idea);
  if (Object.keys(add).length) changeIdea(idea.id, add);
}
