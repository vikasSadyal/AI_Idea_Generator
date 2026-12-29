"use client";

import { useSyncExternalStore } from "react";
import { generateIdeas, keywordRows, makeIdea, ownIdea, baseOf, type Check, type Evidence, type Idea, type Run, withGoogle, withoutSellers } from "./engine";
import type { Found } from "./research";
import { endLogin, takeBack } from "./login";
import { stopViewing, viewing } from "./viewing";
import { emptyWorkspace, onSaved, repo, type Saved, type Workspace } from "./repo";

type State = { ready: boolean; error: string; openId: string | null; workspace: Workspace; saved: Saved };
const initial: State = { ready: false, error: "", openId: null, workspace: emptyWorkspace, saved: "browser" };
let state = initial;
let loading: Promise<void> | undefined;
const listeners = new Set<() => void>();

function set(change: Partial<State>) {
  state = { ...state, ...change };
  listeners.forEach(listener => listener());
}
onSaved(saved => { if (saved !== state.saved) set({ saved }); });
// Scans from before Google was part of the score get it now, so all your ideas can be compared.
function countGoogle(idea: Idea): Idea {
  const { evidence: old, check, history } = idea;
  if (!old || old.google || !check?.google || check.kind !== "live") return idea;
  const evidence = withGoogle(old, check);
  return { ...idea, evidence, ...(history && { history: history.map(p => (p.at === check.at ? { ...p, score: evidence.score } : p)) }) };
}
// Wait for this before saving from a page that doesn't show the workspace, or saved work would be overwritten.
export function whenReady() {
  loading ??= repo.load().then(
    saved => {
      const workspace = { ...saved, ideas: Object.fromEntries(Object.entries(saved.ideas).map(([id, idea]) => [id, countGoogle(idea)])) };
      const back = takeBack() ?? lastOpen(); // the idea that was open before logging in or reloading
      set({ ready: true, workspace, ...(back && workspace.ideas[back] && { openId: back }) });
    },
    () => set({ ready: true, error: "Your saved work couldn't be opened. Look at your internet connection and reload the page." }),
  );
  return loading;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  void whenReady();
  return () => { listeners.delete(listener); };
}
export const useStore = () => useSyncExternalStore(subscribe, () => state, () => initial);

function update(change: Partial<Workspace>) {
  const workspace = { ...state.workspace, ...change };
  set({ workspace });
  repo.save(workspace).then(
    () => { if (state.error) set({ error: "" }); },
    () => set({ error: "Your last change wasn't saved. This browser's storage may be full or blocked." }),
  );
}

// The open idea is remembered in this browser, so every page shows it again after a reload.
const LAST = "ideagenerator.open";
const lastOpen = () => { if (viewing()) return null; try { return localStorage.getItem(LAST); } catch { return null; } };
export function openIdea(id: string | null) {
  set({ openId: id });
  if (viewing()) return;
  try { if (id) localStorage.setItem(LAST, id); else localStorage.removeItem(LAST); } catch { /* it opens the best idea instead */ }
}
export const setLanguage = (language: string) => update({ language });
export const setName = (name: string) => update({ name });
export async function logOut() {
  if (viewing()) return stopViewing();
  if (!(await repo.leave())) {
    if (!confirm("Your last changes aren't saved in your account yet, and logging out would lose them. Log out anyway?")) return;
    await repo.leave(true);
  }
  openIdea(null);
  await endLogin();
}
export const clearWorkspace = () => { openIdea(null); update(emptyWorkspace); };

export const ideaNow = (id: string): Idea | undefined => state.workspace.ideas[id];
export const languageNow = () => state.workspace.language;
export function changeIdea(id: string, change: Partial<Idea>) {
  update({ ideas: { ...state.workspace.ideas, [id]: { ...state.workspace.ideas[id], ...change } } });
}
// Returns the idea's id, or null when nothing was typed.
export function addOwnIdea(text: string, notes = "") {
  const idea = ownIdea(text);
  if (!idea) return null;
  const { id } = idea, old = state.workspace.ideas[id];
  if (!old) update({ ideas: { ...state.workspace.ideas, [id]: { ...idea, notes } } });
  else if (notes && !old.notes) changeIdea(id, { notes });
  openIdea(id);
  return id;
}
// Rewrites the idea for another customer. "step" 1 is the next one.
export function nextCustomer(id: string, step = 1) {
  const old = state.workspace.ideas[id];
  const { status, notes, talks, spend, enquiries, paid, createdAt, check, market, money, board, built, brand, history, written } = old;
  changeIdea(id, { ...makeIdea(old.base, old.evidence, old.angle + step), status, notes, talks, spend, enquiries, paid, createdAt, check, market, money, board, built, brand, history, written, fav: old.fav, notRivals: old.notRivals });
}
// Takes a seller out of the score, or puts it back. The choice is kept for the next scan too.
export function markSeller(id: string, name: string, out: boolean) {
  const idea = state.workspace.ideas[id];
  if (!idea?.evidence) return;
  const notRivals = [...(idea.notRivals ?? []).filter(x => x !== name), ...(out ? [name] : [])];
  changeIdea(id, { notRivals, evidence: withoutSellers(idea.evidence, notRivals) });
}
export function saveCheck(id: string, check: Check, read?: Evidence) {
  const idea = state.workspace.ideas[id], evidence = read && withoutSellers(read, idea?.notRivals);
  if (!idea) return; // deleted while the check was running
  const past = idea.history ?? [];
  // A scan of many keywords saves again and again, so its line in the history is replaced.
  if (evidence) changeIdea(id, { history: [...past.filter(p => p.at !== check.at), { at: check.at, kind: check.kind, score: evidence.score, sellers: evidence.sellers, lasting: evidence.lasting, price: evidence.price }].slice(-24) });
  // A price that came from the last scan follows the new one, also when the new one has none. A price you typed stays.
  changeIdea(id, { check, ...(evidence && { evidence, ...((!idea.price || idea.price === String(idea.evidence?.price)) && { price: evidence.price ? String(evidence.price) : "" }) }) });
}
export function clearSaved(id: string) {
  if (state.workspace.ideas[id]?.check?.kind === "saved") changeIdea(id, { evidence: null });
}
export function importRuns(runs: Run[], found: Found[] = []) {
  const ideas = { ...state.workspace.ideas };
  // Google's part of the research, for ideas that were searched there too.
  const checkOf = (id: string): Check | undefined => { const f = found.find(x => baseOf(x.words) === id); return f && { kind: "live", words: f.words, at: f.at, found: true, google: f.google, trend: f.trend }; };
  const fresh = generateIdeas(runs);
  let added = 0;
  for (const idea of fresh) {
    // Ideas already in the list keep your changes; only the evidence is refreshed.
    const old = ideas[idea.id]?.check, check = checkOf(idea.id);
    if (old?.kind === "live" && (check?.at ?? "") < old.at) continue; // you scanned this idea on the site later than that
    const evidence = idea.evidence && withGoogle(idea.evidence, check);
    if (ideas[idea.id]) ideas[idea.id] = { ...ideas[idea.id], evidence: evidence && withoutSellers(evidence, ideas[idea.id].notRivals), check };
    else { ideas[idea.id] = { ...idea, evidence, check }; added++; }
  }
  const rows = new Map(state.workspace.keywords.map(k => [`${k.keyword}|${k.country}`, k]));
  for (const row of keywordRows(runs)) rows.set(`${row.keyword}|${row.country}`, row);
  update({ ideas, keywords: [...rows.values()].sort((a, b) => b.score - a.score), importedAt: new Date().toISOString() });
  return { checked: runs.length, found: fresh.length, added };
}
export const sortIdeas = (ideas: Record<string, Idea>) =>
  Object.values(ideas).sort((a, b) => (b.evidence?.score ?? -1) - (a.evidence?.score ?? -1));

// The idea the tools work on: the one opened last, or else the best one.
export function useOpenIdea() {
  const { openId, workspace } = useStore();
  return (openId ? workspace.ideas[openId] : undefined) ?? sortIdeas(workspace.ideas).find(i => i.status !== "Dropped");
}
