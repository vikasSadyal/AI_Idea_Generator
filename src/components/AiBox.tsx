"use client";

import { useEffect, useState } from "react";
import type { Idea } from "@/lib/engine";
import { aiOpen, askCheck, scanned, useChecks } from "@/lib/checks";
import { models, type Model } from "@/lib/fullreport";
import { goLogin, needLogin } from "@/lib/login";
import { researchParts } from "@/lib/research";
import { changeIdea, setLanguage, useStore } from "@/lib/store";
import { CHATS, factsOf, LANGUAGES, promptFor, TOOLS, type Tool, type Written } from "@/lib/tools";
import { track } from "@/lib/track";


// Lets any AI write this tool's text: inside the dashboard when a service is switched on, or with a prompt to copy.
export function AiBox({ idea, tool }: { idea: Idea; tool: Tool }) {
  const [ready, setReady] = useState<Model[]>([]);
  const { language } = useStore().workspace;
  const [model, setModel] = useState("");
  const [wantWeb, setWeb] = useState(false);
  const { extension, phone, busy: scanning } = useChecks(), research = researchParts(idea), fresh = scanned(idea);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");
  useEffect(() => { let on = true; void models().then(list => { if (on) setReady(list); }); return () => { on = false; }; }, []);
  const chosen = ready.find(m => m.id === model) ?? ready[0], written = idea.written?.[tool], name = TOOLS.find(t => t.id === tool)!.name;
  // Groq, ChatGPT and Gemini can't search from here, but they get everything the extension read.
  const canWeb = !ready.length || Boolean(chosen?.web), web = wantWeb && canWeb;
  async function copy(text: string, note: string) {
    try { await navigator.clipboard.writeText(text); setSaid(note); } catch { setSaid("Couldn't copy. Allow this site to use the clipboard and try again."); }
  }
  async function write() {
    if (needLogin(idea.id)) return;
    track("ai", name); setBusy(true); setSaid("");
    try {
      const res = await fetch("/api/write", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tool, facts: factsOf(idea), language, model: chosen?.id, web: web && chosen?.web }) });
      if (res.status === 401) { goLogin(idea.id); return; } // the login ran out
      const data = await res.json() as Omit<Written, "at" | "language"> & { error?: string };
      const results = idea.check?.google?.results ?? [], scan = !data.sources?.length && results.length > 0;
      if (data.text) changeIdea(idea.id, { written: { ...idea.written, [tool]: { text: data.text, model: data.model, sources: scan ? results : data.sources, scan, language, at: new Date().toISOString() } } });
      else setSaid(data.error ?? "That didn't work. Try again.");
    } catch { setSaid("That didn't work. Look at your internet connection and try again."); }
    setBusy(false);
  }
  if (!aiOpen(idea, phone) && !written) return null; // the next step card says how to open it
  return (
    <section id="ai-box" className="no-print board mt-4 rounded-2xl p-5">
      <h2 className="text-xl">Get this written by AI</h2>
      <p className="mt-2 max-w-[64ch]">{ready.length ? "It uses your idea and the research below. Or copy the prompt and paste it into any AI you like." : "Copy a prompt that already has your idea and its research in it, then paste it into any AI you like."}</p>
      <div className="tile mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl px-4 py-3">
        <p className="min-w-0 flex-1 basis-72 pt-1"><strong className="font-semibold">Research it gets:</strong> {research.length ? `${research.join(", ")}.` : "none yet."}{!fresh && " This is our saved research. A scan in Chrome on a computer gives a better result."}</p>
        {extension && <button className="btn" disabled={Boolean(scanning)} onClick={() => { askCheck(idea.id, true); window.scrollTo({ top: 0 }); }}>{fresh ? "Scan again" : "Scan now"}</button>}
      </div>
      <div className="mt-5 flex flex-wrap items-end gap-4">
        <label className="font-medium"><span>Language</span><select aria-label="Language" className="field mt-1 block" value={language} onChange={e => setLanguage(e.target.value)}>{LANGUAGES.map(l => <option key={l}>{l}</option>)}</select></label>
        {ready.length > 0 && <label className="font-medium"><span>AI</span><select aria-label="AI" className="field mt-1 block" value={chosen?.id} onChange={e => setModel(e.target.value)}>{ready.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>}
        {canWeb && <label className="tick"><input type="checkbox" checked={web} onChange={e => setWeb(e.target.checked)} /><span>Look on the web too</span></label>}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {ready.length > 0 && <button id="ai-write" className="btn btn-accent" onClick={write} disabled={busy}>{busy ? "Writing…" : `Write it with ${chosen?.name}`}</button>}
        <button className={ready.length ? "btn" : "btn btn-accent"} onClick={() => { track("copy", "prompt"); void copy(promptFor(factsOf(idea), tool, language, web), "Prompt copied. Open an AI and paste it."); }}>Copy the prompt</button>
        <span className="pt-1">then open</span>
        {CHATS.map(([title, href]) => <a key={title} href={href} target="_blank" rel="noreferrer" className="btn">{title}</a>)}
      </div>
      <p aria-live="polite" className="mt-3 min-h-6">{said || (busy ? "This can take a minute." : "")}</p>
      {written && (
        <article className="mt-4 rounded-xl bg-paper p-5 lift-sm md:p-7">
          <p dir="auto" className="max-w-[75ch] whitespace-pre-wrap [overflow-wrap:anywhere]">{written.text}</p>
          {written.sources.length > 0 && <><h3 className="mt-5 text-xl">{written.scan ? "Google results from your scan" : "Where it looked"}</h3><ul className="mt-1 grid list-disc gap-1 pl-5">{written.sources.filter(s => /^https?:/.test(s.url)).map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer nofollow" className="underline [overflow-wrap:anywhere]">{s.title}</a></li>)}</ul></>}
          <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-line pt-4"><button className="btn" onClick={() => copy(written.text, "Copied.")}>Copy text</button><p className="flex-1 basis-60 text-base text-soft">Written by {written.model} on {new Date(written.at).toLocaleDateString("en-IN", { day: "numeric", month: "long" })}. AI can be wrong, so check it before you use it.</p></div>
        </article>
      )}
    </section>
  );
}
