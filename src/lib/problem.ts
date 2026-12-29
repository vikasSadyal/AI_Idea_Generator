"use client";

import { withoutCode } from "./address";
import { track } from "./track";

// Tells the Health page that something broke here. At most 5 for each opened page.
// It has no name or email, and it is sent whatever the person chose about counting, so broken pages get fixed.
// Errors made by the visitor's own browser extensions are not ours, so they are left out.
let sent = 0;
const told = new Set<unknown>();
export function report(error: unknown) {
  if (told.has(error)) return;
  told.add(error);
  const e = error instanceof Error ? error : null, detail = e?.stack ?? "", message = e ? `${e.name}: ${e.message}` : typeof error === "string" ? error : "Unknown error";
  if (/(chrome|moz|safari-web)-extension:\/\//.test(detail) || sent++ >= 5) return;
  track("error", e?.name ?? "Unknown");
  fetch("/api/problem", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: message.slice(0, 400), where: withoutCode(location.pathname).slice(0, 120), detail: detail.slice(0, 1500) }), keepalive: true }).catch(() => {});
}
