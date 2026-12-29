"use client";

import { withoutCode } from "./address";
import type { EventName } from "./events";
import { choice } from "./consent";
import { viewing } from "./viewing";

// A random number for this browser tab. It is gone when the tab closes, so nobody is followed from day to day.
function visit() {
  try {
    const old = sessionStorage.getItem("visit");
    if (old) return old;
    const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), n => n.toString(16).padStart(2, "0")).join("");
    sessionStorage.setItem("visit", id);
    return id;
  } catch { return ""; }
}
let from: string | undefined;

// Counts one action, only after the person allowed it. Browsers that ask not to be tracked are left alone, and so are the admin pages.
export function track(name: EventName, detail = "") {
  if (typeof window === "undefined" || navigator.doNotTrack === "1" || (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl || location.pathname.startsWith("/admin") || viewing()) return;
  if (choice() !== "yes") return;
  const id = visit();
  if (!id) return;
  if (from === undefined) {
    try { const host = document.referrer ? new URL(document.referrer).host : ""; from = host === location.host ? "" : host; } catch { from = ""; }
  }
  const body = JSON.stringify({ visit: id, name, detail, path: withoutCode(location.pathname), from, device: innerWidth < 768 ? "Phone" : "Computer" });
  if (!navigator.sendBeacon?.("/api/track", body)) fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
}
