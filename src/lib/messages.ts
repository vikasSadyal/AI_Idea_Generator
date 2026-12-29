"use client";

import { useSyncExternalStore } from "react";
import type { Ticket } from "./desk";
import { viewing } from "./viewing";

// The user's messages and our replies. Looks for new ones every 30 seconds while the page is visible.
type State = { ready: boolean; tickets: Ticket[]; notice: string; open: boolean };
const initial: State = { ready: false, tickets: [], notice: "", open: true };
let state = initial, timer: ReturnType<typeof setInterval> | undefined, order = 0;
const listeners = new Set<() => void>();
const KEY = "ideagenerator.messages";

function key(make: boolean) {
  if (viewing()) return "";
  try {
    let value = localStorage.getItem(KEY) ?? "";
    if (!value && make) localStorage.setItem(KEY, value = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, "0")).join(""));
    return value;
  } catch { return ""; }
}
// Returns an error to show, or "" when it worked.
export async function desk(what: "list" | "new" | "reply" | "seen", data: object = {}): Promise<string> {
  if (what !== "list" && viewing()) return "You are only viewing this account, so you can't send messages from it.";
  const mine = ++order, id = key(what === "new");
  if (what === "new" && !id) return "Your browser blocks saving on this site, so we couldn't send you a reply here. Allow it and try again.";
  try {
    const res = await fetch("/api/desk", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ do: what, key: id, ...data }) });
    const answer = await res.json() as Omit<State, "ready"> & { error?: string };
    if (!res.ok || answer.error) return answer.error ?? "That didn't work. Try again.";
    if (mine === order) { state = { ready: true, tickets: answer.tickets, notice: answer.notice, open: answer.open }; listeners.forEach(l => l()); }
    return "";
  } catch { return "That didn't work. Look at your internet connection and try again."; }
}
const look = () => { if (!document.hidden) void desk("list"); };
function subscribe(listener: () => void) {
  if (!listeners.size) { void desk("list"); timer = setInterval(look, 30_000); document.addEventListener("visibilitychange", look); }
  listeners.add(listener);
  return () => { listeners.delete(listener); if (!listeners.size) { clearInterval(timer); document.removeEventListener("visibilitychange", look); } };
}
export const useMessages = () => useSyncExternalStore(subscribe, () => state, () => initial);
