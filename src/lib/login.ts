"use client";
/* eslint-disable @next/next/no-location-assign-relative-destination -- a full page load on purpose: it starts clean with the new login */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { viewing } from "./viewing";

// User accounts, kept by Supabase. The admin login (lib/admin.ts) is separate.
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const accountsOn = Boolean(URL_ && KEY);

let client: Promise<SupabaseClient> | undefined;
// Loaded only when it's needed, so the public pages stay light.
export const supabase = () => (client ??= import("@supabase/ssr").then(m => m.createBrowserClient(URL_, KEY, { auth: { detectSessionInUrl: false } })));

// A quick look at the login cookie, for what the page shows. The server does the real check (lib/account.ts).
export const loggedIn = () => Boolean(viewing()) || /(^|; )sb-[^=]+-auth-token(\.\d+)?=./.test(document.cookie);
// Looks again when the login changes, when you come back to the tab, and when the Back button brings an old page back.
function watch(look: () => void) {
  const cookies = (window as { cookieStore?: EventTarget }).cookieStore;
  window.addEventListener("focus", look); window.addEventListener("pageshow", look); document.addEventListener("visibilitychange", look); cookies?.addEventListener("change", look);
  return () => { window.removeEventListener("focus", look); window.removeEventListener("pageshow", look); document.removeEventListener("visibilitychange", look); cookies?.removeEventListener("change", look); };
}
export const useLoggedIn = () => useSyncExternalStore(watch, loggedIn, () => null);

let leaving = false;
// While somebody logs in on a dashboard page, that page must not start again by itself: it is about to open another one.
export const holdPage = (on: boolean) => { leaving = on; };
// Always ends the login in this browser, also when Supabase can't be reached.
export async function endLogin() {
  leaving = true;
  try { await (await supabase()).auth.signOut({ scope: "local" }); } catch { /* the cookies go below */ }
  for (const [, name] of document.cookie.matchAll(/(?:^|; )(sb-[^=]+-auth-token(?:\.\d+)?)=/g)) document.cookie = `${name}=; path=/; max-age=0`;
  location.assign("/login");
}
// For the dashboard: when you log out or in somewhere else, this page still holds the old account's ideas, so it starts again.
export function useFreshLogin() {
  const login = useLoggedIn(), first = useRef<boolean | null>(null);
  useEffect(() => {
    if (login === null) return;
    if (first.current === null) first.current = login;
    else if (first.current !== login && !leaving) location.reload();
    const back = (event: PageTransitionEvent) => { if (event.persisted && first.current !== loggedIn()) location.reload(); };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, [login]);
}

// Who is logged in, read from the login saved in this browser.
export function useAccount() {
  const login = useLoggedIn(), [who, setWho] = useState({ id: "", email: "", name: "", photo: "" });
  useEffect(() => {
    const seen = viewing();
    if (seen) queueMicrotask(() => setWho(seen));
    else if (login) supabase().then(s => s.auth.getSession()).then(({ data }) => { const user = data.session?.user, photo = String(user?.user_metadata.avatar_url ?? ""); setWho({ id: user?.id ?? "", photo: /^https:\/\/[\w-]+\.googleusercontent\.com\//.test(photo) ? photo : "", email: user?.email ?? "", name: String(user?.user_metadata.full_name ?? "") }); }, () => {});
  }, [login]);
  return { login, ...who };
}

// Remembers which idea was open, so the person comes back to it after logging in. Kept in this browser, not in the address.
const BACK = "ideagenerator.back";
export const rememberIdea = (ideaId: string) => { try { localStorage.setItem(BACK, ideaId); } catch { /* they land on the dashboard instead */ } };
// The sign-in popup (components/SignInPopup.tsx). "start": the idea was typed just now, so the popup checks it first.
export type Ask = { idea: string; start: boolean };
let asking: Ask | null = null;
const askers = new Set<() => void>();
const ask = (next: Ask | null) => { asking = next; askers.forEach(l => l()); };
export const closeLogin = () => ask(null);
export const useAsking = () => useSyncExternalStore(l => { askers.add(l); return () => { askers.delete(l); }; }, () => asking, () => null);
// Opens the popup over the page. A page without the popup goes to the login page.
export function goLogin(ideaId: string, start = false) {
  rememberIdea(ideaId);
  if (askers.size) ask({ idea: ideaId, start }); else location.assign("/login");
}
// True when the person was asked to log in. Use it before anything that needs an account.
export function needLogin(ideaId: string) {
  if (!accountsOn || loggedIn()) return false;
  goLogin(ideaId);
  return true;
}
export const afterLogin = () => { try { return localStorage.getItem(BACK) ? "/app/idea-validator" : "/app"; } catch { return "/app"; } };
export function takeBack() {
  if (viewing()) return null;
  try { const id = localStorage.getItem(BACK); if (id && loggedIn()) localStorage.removeItem(BACK); return loggedIn() ? id : null; } catch { return null; }
}

const SAYS: Record<string, string> = {
  invalid_credentials: "That email or password isn't right. If you joined with Google, use the Google button.",
  email_not_confirmed: "Confirm your email first. We sent you a link when you signed up.",
  user_already_exists: "You already have an account with this email. Log in instead.",
  email_exists: "You already have an account with this email. Log in instead.",
  weak_password: "That password is too easy to guess. Make it longer, or mix letters and numbers.",
  same_password: "That is your old password. Choose a different one.",
  email_address_invalid: "That email address doesn't look right. Check it and try again.",
  email_address_not_authorized: "We can't send emails to this address yet. Use the Google button for now.",
  over_email_send_rate_limit: "We've sent too many emails for now. Wait an hour, or use the Google button.",
  over_request_rate_limit: "That's a lot of tries. Wait a few minutes and try again.",
  signup_disabled: "New accounts are closed right now.",
  session_not_found: "Your login has ended. Ask for a new link.",
};
export function explain(error: { code?: string; name?: string }) {
  if (error.name === "AuthRetryableFetchError") return "Couldn't reach the login service. Look at your internet connection and try again.";
  if (error.name === "AuthSessionMissingError") return SAYS.session_not_found;
  return SAYS[error.code ?? ""] ?? "That didn't work. Try again in a minute.";
}
export const backTo = (next: string, from: string) => `${location.origin}/auth/confirm?from=${from}&next=${encodeURIComponent(next)}`;
// Sends the browser to Google. Gives back what went wrong, or "" when it is on its way.
export async function googleLogin() {
  try {
    const { error } = await (await supabase()).auth.signInWithOAuth({ provider: "google", options: { redirectTo: backTo(afterLogin(), "google") } });
    return error ? explain(error) : "";
  } catch (e) { return explain(e as Error); }
}
