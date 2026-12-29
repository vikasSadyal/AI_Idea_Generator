"use client";

import { useSyncExternalStore } from "react";

// Asking to add the Chrome extension. A payment turns it on, and it stays on (also after a reload) until the person starts a scan or presses Later.
export const EXT_FILE = "/ai-idea-generator-extension.zip";
// Fill this in when the extension is in the Chrome Web Store. The four steps then become one button.
export const STORE_URL: string = "";
const KEY = "ideagenerator.setup";
const listeners = new Set<() => void>();
export type Setup = "" | "paid" | "asked";
const read = (): Setup => { try { const v = localStorage.getItem(KEY); return v === "paid" || v === "asked" ? v : ""; } catch { return ""; } };
let now: Setup | null = null;
export function setSetup(next: Setup) {
  now = next;
  try { if (next) localStorage.setItem(KEY, next); else localStorage.removeItem(KEY); } catch { /* it still works until the page is reloaded */ }
  listeners.forEach(l => l());
}
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export const useSetup = () => useSyncExternalStore(subscribe, () => (now ??= read()), (): Setup => "");
