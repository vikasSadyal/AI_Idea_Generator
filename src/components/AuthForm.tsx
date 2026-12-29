"use client";

import Link from "next/link";
import { useState } from "react";
import { accountsOn, afterLogin, backTo, explain, googleLogin, holdPage, supabase } from "@/lib/login";
import { Google } from "./GoogleButton";

export type Mode = "login" | "signup" | "forgot" | "new";
const PROBLEMS: Record<string, string> = {
  google: "The Google login wasn't finished. Try again.",
  link: "That link didn't work. It may be old, or already used. If you were confirming your email, try logging in.",
};
const BUTTON = { login: ["Log in", "Logging in…"], signup: ["Create my account", "Creating…"], forgot: ["Send me a link", "Sending…"], new: ["Save new password", "Saving…"] };

// In the sign-in popup "onMode" changes the form there, so the person stays on the page. The popup has its own Google button.
export function AuthForm({ mode, problem = "", onMode }: { mode: Mode; problem?: string; onMode?: (mode: Mode) => void }) {
  const go = (to: Mode, href: string, text: string, look: string) => (onMode ? <button type="button" className={look} onClick={() => onMode(to)}>{text}</button> : <Link href={href} className={look}>{text}</Link>);
  const [error, setError] = useState(PROBLEMS[problem] ?? "");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [again, setAgain] = useState("");
  const [confirm, setConfirm] = useState(""); // the email that still has to be confirmed

  async function google() {
    setBusy(true); setError("");
    const problem = await googleLogin();
    if (!problem) return; // the browser is on its way to Google
    setError(problem);
    setBusy(false);
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget), email = String(data.get("email") ?? "").trim(), password = String(data.get("password") ?? "");
    setBusy(true); setError(""); setConfirm(""); holdPage(true);
    try {
      const { auth } = await supabase();
      const { error, go } = mode === "login" ? { ...(await auth.signInWithPassword({ email, password })), go: true }
        : mode === "new" ? { ...(await auth.updateUser({ password })), go: true }
        : mode === "forgot" ? { ...(await auth.resetPasswordForEmail(email, { redirectTo: backTo("/new-password", "email") })), go: false }
        : await auth.signUp({ email, password, options: { emailRedirectTo: backTo(afterLogin(), "email") } }).then(r => ({ error: r.error, go: Boolean(r.data.session) }));
      if (error) { setError(explain(error)); if (error.code === "email_not_confirmed") setConfirm(email); }
      else if (go) { location.assign(afterLogin()); return; }
      else setSentTo(email);
    } catch (e) { setError(explain(e as Error)); }
    setBusy(false); holdPage(false);
  }
  async function resend(email: string) {
    setAgain("Sending…");
    try {
      const { auth } = await supabase();
      const { error } = mode === "forgot" ? await auth.resetPasswordForEmail(email, { redirectTo: backTo("/new-password", "email") })
        : await auth.resend({ type: "signup", email, options: { emailRedirectTo: backTo(afterLogin(), "email") } });
      setAgain(error ? explain(error) : "Sent again.");
    } catch (e) { setAgain(explain(e as Error)); }
  }

  if (!accountsOn) return <p className="mt-5">Accounts aren&apos;t set up yet. <Link href="/app" className="underline">Open the workspace</Link></p>;
  if (sentTo) return (
    <div role="status" className="mt-5">
      <p className="text-lg [overflow-wrap:anywhere]">Look in <strong>{sentTo}</strong> for our email and open the link in it.</p>
      <p className="mt-3 text-soft">{mode === "signup" ? "Nothing after a few minutes? Look in Spam. If you already have an account, no new email comes, so log in instead." : "It only comes if this email has an account. Look in Spam too."}</p>
      <div className="mt-6 flex flex-wrap gap-3"><button className="btn" disabled={again === "Sending…"} onClick={() => resend(sentTo)}>Send it again</button>{go("login", "/login", "Log in", "btn btn-main")}</div>
      <p aria-live="polite" className="mt-3 min-h-6 font-medium">{again}</p>
      <button className="underline" onClick={() => { setSentTo(""); setAgain(""); }}>Use another email</button>
    </div>
  );
  return (
    <>
      {!onMode && (mode === "login" || mode === "signup") && <>
        <button type="button" className="btn btn-lg mt-4 w-full gap-3" onClick={google} disabled={busy}><Google />Continue with Google</button>
        <p className="mt-4 flex items-center gap-4 text-soft before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or use your email</p>
      </>}
      <form onSubmit={submit} className="mt-3 grid gap-3">
        {mode !== "new" && <label className="font-medium">Email<input name="email" type="email" required maxLength={200} autoComplete="email" className="field mt-1 block w-full" /></label>}
        {mode !== "forgot" && (
          <div>
            <div className="flex items-baseline justify-between gap-3"><label htmlFor="password" className="font-medium">{mode === "new" ? "New password" : "Password"}</label>{mode === "login" && go("forgot", "/forgot-password", "Forgot it?", "underline")}</div>
            <div className="relative mt-1">
              <input id="password" name="password" type={show ? "text" : "password"} required minLength={mode === "login" ? undefined : 8} maxLength={72} autoComplete={mode === "login" ? "current-password" : "new-password"} aria-describedby={mode === "login" ? undefined : "rule"} className="field block w-full pr-18!" />
              <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute inset-y-0 right-0 px-3 pt-1 font-medium text-brand underline">{show ? "Hide" : "Show"}</button>
            </div>
            {mode !== "login" && <p id="rule" className="mt-1 text-base text-soft">8 characters or more.</p>}
          </div>
        )}
        <p role="alert" className={error ? "rounded-md bg-tint px-4 pb-2 pt-3 font-medium" : "sr-only"}>{error}</p>
        {confirm && <div className="flex flex-wrap items-center gap-3"><button type="button" className="btn" disabled={again === "Sending…"} onClick={() => resend(confirm)}>Send the link again</button><span aria-live="polite">{again}</span></div>}
        <button className="btn btn-main btn-lg w-full" disabled={busy}>{BUTTON[mode][busy ? 1 : 0]}</button>
      </form>
      <div className="mt-4 border-t border-line pt-3 text-center">
        {mode === "login" ? <p>New here? {go("signup", "/signup", "Create an account", "font-semibold text-brand underline")}</p>
          : mode === "signup" ? <><p>Have an account? {go("login", "/login", "Log in", "font-semibold text-brand underline")}</p><p className="mt-1 text-soft">See <Link href="/privacy" className="underline">how we handle your information</Link>.</p></>
          : mode === "new" ? <Link href="/app" className="underline">Keep my old password</Link> : go("login", "/login", "Back to log in", "underline")}
      </div>
    </>
  );
}
