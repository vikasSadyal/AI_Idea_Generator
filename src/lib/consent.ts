"use client";

import { useSyncExternalStore } from "react";

// The person's answer to the privacy pop-up: may we count what they use? Nothing is counted before they say yes.
export type Choice = "yes" | "no" | "";
const KEY = "ideagenerator.count", OLD = "ideagenerator.nocount", EVENT = "ideagenerator-choice"; // OLD: turned off in Settings before the pop-up existed
let kept: Choice = ""; // when the browser blocks storage, the answer lasts until the page closes
export function choice(): Choice {
  try { const saved = localStorage.getItem(KEY); return saved === "yes" || saved === "no" ? saved : localStorage.getItem(OLD) ? "no" : kept; } catch { return kept; }
}
export function choose(answer: "yes" | "no") {
  kept = answer;
  try { localStorage.setItem(KEY, answer); localStorage.removeItem(OLD); if (answer === "no") sessionStorage.removeItem("visit"); } catch { /* storage is blocked */ }
  dispatchEvent(new Event(EVENT));
}
const listen = (tell: () => void) => { addEventListener(EVENT, tell); addEventListener("storage", tell); return () => { removeEventListener(EVENT, tell); removeEventListener("storage", tell); }; };
export const useChoice = () => useSyncExternalStore<Choice | "server">(listen, choice, () => "server");

// How often the footer link asked for the pop-up.
let asked = 0;
export const askAgain = () => { asked++; dispatchEvent(new Event(EVENT)); };
export const useAsked = () => useSyncExternalStore(listen, () => asked, () => 0);
