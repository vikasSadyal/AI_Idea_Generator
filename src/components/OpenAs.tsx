"use client";

import { useEffect, useSyncExternalStore } from "react";
import { startViewing, stopViewing, viewing, viewingText, type Viewing } from "@/lib/viewing";
import { Icon } from "./Icon";

export function OpenAs({ who }: { who: Viewing }) {
  useEffect(() => { startViewing(who); location.replace("/app"); }, [who]);
  return <p role="status">Opening {who.email || "this account"}…</p>;
}

// Shown on every page while an admin looks at someone's account.
export function ViewingBar() {
  const text = useSyncExternalStore(() => () => {}, viewingText, () => ""), who = text ? viewing() : null;
  if (!who) return null;
  return (
    <div className="no-print mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bar-accent px-4 py-2.5 text-night">
      <Icon name="people" className="size-5" />
      <p className="min-w-0 flex-1 pt-1 [overflow-wrap:anywhere]"><strong className="font-semibold">You are viewing the account of {who.email || who.name}.</strong> Nothing you change here is saved. Their messages and extension keywords stay in their own browser, so they don&apos;t show.</p>
      <button className="btn" onClick={stopViewing}>Stop viewing</button>
    </div>
  );
}
