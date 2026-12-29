"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { accountsOn, useAccount } from "@/lib/login";
import { logOut, useStore } from "@/lib/store";
import { GoogleButton } from "./GoogleButton";
import { Icon } from "./Icon";

// The photo and name at the top right of the dashboard, with the account menu under it.
export function Profile({ className = "" }: { className?: string }) {
  const { login, email, name, photo } = useAccount(), typed = useStore().workspace.name.trim();
  const [open, setOpen] = useState(false), [broken, setBroken] = useState(false);
  const box = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    addEventListener("pointerdown", outside); addEventListener("keydown", key);
    return () => { removeEventListener("pointerdown", outside); removeEventListener("keydown", key); };
  }, [open]);
  const shown = typed || name, letter = [...(shown || email)][0]?.toUpperCase(), row = "flex w-full items-center gap-3 rounded-lg px-3 pb-1.5 pt-2.5 text-left font-medium hover:bg-tint";
  const link = (href: string, text: string, icon: string) => <Link href={href} onClick={() => setOpen(false)} className={row}><Icon name={icon} className="mb-1 size-5 text-brand" />{text}</Link>;
  // eslint-disable-next-line @next/next/no-img-element -- a small photo straight from Google
  const face = login && photo && !broken ? <img src={photo} alt="" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="size-full rounded-full object-cover" />
    : letter && (login || typed) ? <span className="pt-1">{letter}</span> : <Icon name="person" className="size-5" />;
  // Logged out: a way in, never a name or a picture. Nothing shows until we know, so the wrong one never flashes.
  if (accountsOn && !login) return (
    <div className={`no-print flex shrink-0 items-center gap-3 ${login === null ? "invisible" : ""} ${className}`}>
      <Link href="/login" className="pt-1 font-medium underline max-xl:hidden">Use email</Link>
      <GoogleButton />
    </div>
  );
  return (
    <div ref={box} className={`no-print relative z-30 ${className}`}>
      <button ref={button} aria-label={`Your profile${login && shown ? `, ${shown}` : ""}`} aria-expanded={open} aria-controls={open ? "profile-menu" : undefined} onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-full bg-paper py-2 pl-2.5 pr-4 font-semibold text-ink hover:bg-tint">
        <span className="gloss grid size-8 shrink-0 place-items-center rounded-full font-bold leading-none text-white">{face}</span>
        <span className="max-w-44 text-left leading-tight max-md:hidden"><span className="block truncate pt-0.5">{shown || (login ? email.split("@")[0] : "Account")}</span></span>
        <svg viewBox="0 0 10 6" className={`w-2.5 shrink-0 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m1 1 4 4 4-4" /></svg>
      </button>
      {open && (
        <div id="profile-menu" className="absolute right-0 top-full max-md:-right-20 mt-2 w-76 rounded-2xl bg-paper p-2 text-ink lift [--focus:var(--color-cover)]">
          <div className="mb-1 flex items-center gap-3 border-b border-line px-3 pb-2.5 pt-2 leading-snug [overflow-wrap:anywhere]">
            <span className="gloss grid size-12 shrink-0 place-items-center rounded-full text-xl font-bold leading-none text-white">{face}</span>
            <span className="min-w-0">
            <strong className="block text-lg font-semibold">{shown || (login ? "Your account" : "You're not logged in")}</strong>
            <span className="text-soft">{login ? email : "Log in for the full scan and AI research."}</span></span>
          </div>
          {link("/app/settings", "Settings", "settings")}
          {link("/app/billing", "Billing", "wallet")}
          {link("/app/help", "Help and feedback", "chat")}
          {login && <button onClick={() => void logOut()} className={`${row} mt-1 border-t border-line`}><Icon name="exit" className="mb-1 size-5 text-brand" />Log out</button>}
        </div>
      )}
    </div>
  );
}
