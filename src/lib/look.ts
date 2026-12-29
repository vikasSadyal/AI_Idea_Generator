"use client";

import { useSyncExternalStore } from "react";
import { LOOK_KEY as KEY } from "./lookstart";

// How the site looks for this person: colour, text size, and light or dark. Kept in this browser only.
// color: "" (white, our own choice), "google", "purple", the name of a gradient (lookstart.ts), or any colour as #rrggbb. mode "device" follows the phone or computer.
export type Look = { color: string; size: number; mode: "light" | "dark" | "device" };
export const NONE: Look = { color: "", size: 1, mode: "light" };
export const COLORS = [["White", ""], ["Google", "google"], ["Purple", "purple"], ["Green", "#188038"], ["Teal", "#0b7a75"], ["Pink", "#d11a5b"], ["Orange", "#c2410c"]] as const;
export const SIZES = [["Small", .92], ["Normal", 1], ["Large", 1.12], ["Very large", 1.25]] as const;

const EVENT = "ideagenerator-look";
let kept = ""; // when the browser blocks storage, the choice lasts until the page closes
const read = () => { try { return localStorage.getItem(KEY) ?? kept; } catch { return kept; } };
const listen = (tell: () => void) => { addEventListener(EVENT, tell); addEventListener("storage", tell); return () => { removeEventListener(EVENT, tell); removeEventListener("storage", tell); }; };
export function useLook(): Look {
  const text = useSyncExternalStore(listen, read, () => "");
  try { return { ...NONE, ...JSON.parse(text || "{}") as Partial<Look> }; } catch { return NONE; }
}
export function setLook(change: Partial<Look> | null) {
  let old = NONE; try { old = { ...NONE, ...JSON.parse(read() || "{}") as Partial<Look> }; } catch { /* a broken note is replaced */ }
  kept = change ? JSON.stringify({ ...old, ...change }) : "";
  try { if (kept) localStorage.setItem(KEY, kept); else localStorage.removeItem(KEY); } catch { /* storage is blocked */ }
  dispatchEvent(new Event(EVENT)); // the small script in lookstart.ts puts it on the page
}
