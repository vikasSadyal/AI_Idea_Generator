"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { quickCheck, scanned, useChecks } from "@/lib/checks";
import { PLANS } from "@/lib/content";
import type { Idea } from "@/lib/engine";
import { closeLogin, useAsking, type Ask } from "@/lib/login";
import { useStore } from "@/lib/store";
import { track } from "@/lib/track";
import { AuthForm, type Mode } from "./AuthForm";
import { GoogleButton } from "./GoogleButton";
import { Icon } from "./Icon";

// Signing in without leaving the page: the page stays behind it, blurred. After signing in, the page with the payment opens.
export function SignInPopup() {
  const ask = useAsking();
  return ask && <Popup key={`${ask.idea}${ask.start}`} ask={ask} />;
}

function Popup({ ask }: { ask: Ask }) {
  const { workspace } = useStore(), { busy, message } = useChecks(), router = useRouter();
  const box = useRef<HTMLDialogElement>(null), [mode, setMode] = useState<Mode | null>(null);
  const idea: Idea | undefined = workspace.ideas[ask.idea], check = idea?.check, open = ask.start && Boolean(check && !check.locked);
  const looking = ask.start && !check && message?.id !== ask.idea, sellers = check?.seen || idea?.evidence?.sellers || 0;

  useEffect(() => { const dialog = box.current; dialog?.showModal(); dialog?.focus(); return () => dialog?.close(); }, []);
  useEffect(() => { if (looking && idea && !busy) void quickCheck(idea.id, idea.base, scanned(idea)); }, [looking, idea, busy]);
  useEffect(() => { if (ask.start) track("unlock", "sign in"); }, [ask.start]);
  // Nothing is locked (payments are off, or it was opened before): show the result itself.
  useEffect(() => { if (open) { closeLogin(); router.push("/app/idea-validator"); } }, [open, router]);

  const title = looking ? "Checking your idea…" : sellers ? `We found ${sellers} ${sellers === 1 ? "seller" : "sellers"}` : "Sign in to go on";
  return (
    <dialog ref={box} tabIndex={-1} aria-labelledby="sign-in-title" onCancel={e => { e.preventDefault(); closeLogin(); }} onClick={e => { if (e.target === e.currentTarget) closeLogin(); }}
      className="no-print m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-[480px] overflow-y-auto rounded-3xl bg-paper p-0 text-base text-ink shadow-[0_30px_60px_-20px_rgb(20_0_50/.6)] outline-none backdrop:bg-night/45 backdrop:backdrop-blur-md">
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <p className="line-clamp-2 pt-1 text-lg">{idea?.title}</p>
          <button type="button" aria-label="Close" onClick={closeLogin} className="-mr-2 -mt-2 grid size-10 shrink-0 place-items-center rounded-full text-3xl leading-none hover:bg-tint">×</button>
        </div>
        <h2 id="sign-in-title" aria-live="polite" className="mt-1 text-4xl">{title}</h2>
        {looking ? <div className="mt-5 h-2 overflow-hidden rounded-full bg-tint"><i className="block h-full w-1/2 animate-pulse rounded-full bg-cover" /></div> : <>
          {mode ? null : sellers > 0 ? <>
            <ul className="mt-4 grid grid-cols-3 gap-2">{["Score", "Go or stop", "Prices"].map(name => <li key={name} className="rounded-xl bg-cream p-3"><p className="flex items-center justify-between gap-1 font-semibold leading-tight"><span className="pt-1">{name}</span><Icon name="lock" className="size-4 shrink-0 text-brand" /></p><i aria-hidden="true" className="mt-2 block h-3 w-3/4 rounded-full bg-cover/45 blur-[4px]" /></li>)}</ul>
            <p className="mt-4 text-lg">Your score, the prices and the risks are ready too. Sign in to go on.</p>
          </> : <p className="mt-2 text-lg">{check ? "We have no saved research on this subject yet. With a plan you can scan today's ads for it, in Chrome on a computer." : "Your idea is saved, so you can go on with it on any device."}</p>}
          {mode ? <AuthForm key={mode} mode={mode} onMode={setMode} /> : <>
            <GoogleButton ideaId={ask.idea} className="btn-main btn-lg mt-6 w-full [&_svg]:rounded-full [&_svg]:bg-paper [&_svg]:p-0.5" />
            <button type="button" className="mt-2 block w-full py-2 text-center font-semibold underline" onClick={() => setMode("login")}>Use email</button>
          </>}
          <p className="mt-3 border-t border-line pt-4 text-center">Signing in is free. The full result comes with a plan, from {PLANS[0].price}.</p>
        </>}
      </div>
    </dialog>
  );
}
