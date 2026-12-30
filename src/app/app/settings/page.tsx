"use client";

import { useState } from "react";
import { AccountPart } from "@/components/AccountPart";
import { SUN } from "@/components/Tiles";
import { useAccount } from "@/lib/login";
import { clearWorkspace, setLanguage, setName, useStore } from "@/lib/store";
import { usePlan } from "@/lib/plan";
import { LANGUAGES } from "@/lib/tools";
import { choose, useChoice } from "@/lib/consent";

export default function Settings() {
  const { ready, workspace, saved } = useStore(), { login, id, name, email, photo } = useAccount(), shown = workspace.name.trim() || name;
  const count = useChoice() === "yes", { data: plan } = usePlan();
  const [broken, setBroken] = useState(false), [copied, setCopied] = useState("");
  async function copyId() { try { await navigator.clipboard.writeText(id); setCopied("Copied"); setTimeout(() => setCopied(""), 2500); } catch { setCopied("Select the ID and copy it"); } }
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(workspace)], { type: "application/json" }));
    Object.assign(document.createElement("a"), { href: url, download: "idea-generator-backup.json" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  return (
    <>
      {/* Nothing can be changed before the account has loaded, or the change would be lost. */}
      <section className={`mb-3 flex flex-wrap items-center gap-x-5 gap-y-4 rounded-2xl p-5 lift-sm ${SUN}`}>
        {/* The Google photo when there is one. An account made with email shows the first letter. */}
        {login && photo && !broken
          // eslint-disable-next-line @next/next/no-img-element -- a small photo straight from Google
          ? <img src={photo} alt="Your Google photo" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="size-20 shrink-0 rounded-full border-4 border-white bg-paper object-cover" />
          : <span className="grid size-20 shrink-0 place-items-center rounded-full bg-paper pt-1.5 text-4xl font-bold text-brand" aria-hidden="true">{(shown || email || "?")[0].toUpperCase()}</span>}
        <div className="min-w-0 flex-1 basis-56 leading-snug [overflow-wrap:anywhere]"><strong className="block text-2xl">{shown || "Add your name below"}</strong><p>{email || "Not logged in"}</p>
          {login && id && <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1"><span>User ID: <span className="select-all font-semibold">{id}</span></span><button type="button" aria-label="Copy your user ID" className="font-semibold text-brand underline" onClick={() => void copyId()}>Copy</button><span role="status">{copied}</span></p>}</div>
        <dl className="grid grid-cols-3 gap-2 text-center max-sm:w-full">{[["Plan", plan?.plan?.name ?? "None yet"], ["Saved ideas", Object.keys(workspace.ideas).length], ["Saved in", !ready ? "Loading" : saved === "browser" ? "This browser" : saved === "waiting" ? "Waiting to sync" : "Your account"]].map(([name, n]) => <div key={name} className="rounded-xl bg-paper/70 px-4 pb-1.5 pt-3"><dt className="text-base">{name}</dt><dd className="font-semibold">{n}</dd></div>)}</dl>
      </section>
      <div className="grid gap-3 lg:grid-cols-2 [&_h2]:text-xl">
        <section className="grid content-start gap-4 rounded-2xl bg-paper p-5 lift-sm">
          <h2 className="text-2xl">Profile</h2>
          <label className="font-medium">Your name<input disabled={!ready} className="field mt-1 block w-full" value={workspace.name} onChange={e => setName(e.target.value)} /></label>
        </section>
        <AccountPart className="grid content-start gap-4 rounded-2xl bg-paper p-5 lift-sm" />
        <section className="grid content-start gap-4 rounded-2xl bg-paper p-5 lift-sm">
          <h2 className="text-2xl">Language and preferences</h2>
          <label className="font-medium">Language for AI writing<select disabled={!ready} className="field mt-1 block w-full" value={workspace.language} onChange={e => setLanguage(e.target.value)}>{LANGUAGES.map(l => <option key={l}>{l}</option>)}</select><span className="mt-1 block font-normal text-soft">The website itself is in English.</span></label>
          <label className="relative flex cursor-pointer items-start gap-3 font-medium"><input type="checkbox" checked={count} onChange={e => choose(e.target.checked ? "yes" : "no")} role="switch" className="peer sr-only" /><i aria-hidden="true" className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-edge transition-colors after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-cover peer-checked:after:translate-x-5 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cover motion-reduce:after:transition-none" /><span className="pt-0.5">Count what I use, to make the site better<span className="block font-normal text-soft">We never save what you type with it.</span></span></label>
        </section>
        <section className="grid content-start gap-4 rounded-2xl bg-paper p-5 lift-sm">
          <h2 className="text-2xl">Your data</h2>
          <p className="text-soft">{saved === "browser" ? "Everything is saved in this browser only. Clearing your browser data deletes it, so log in or download a copy." : "Your ideas are saved in your account, so you see them on every device where you log in. Keywords from the extension stay in this browser."}</p>
          <div className="flex flex-wrap gap-3">
            <button className="btn" disabled={!ready} onClick={download}>Download my data</button>
            <button className="btn text-brand" disabled={!ready} onClick={() => { if (confirm(saved === "browser" ? "Delete all your ideas, keywords and test results from this browser?" : "Delete all your ideas and test results from your account, on every device?")) clearWorkspace(); }}>Delete everything</button>
          </div>
        </section>
      </div>
    </>
  );
}
