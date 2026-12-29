"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DOCUMENTS, readDocument } from "@/lib/document";
import { askCheck } from "@/lib/checks";
import { IDEA_MAX, splitIdea } from "@/lib/engine";
import { accountsOn, goLogin, loggedIn } from "@/lib/login";
import { addOwnIdea, whenReady } from "@/lib/store";
import { track } from "@/lib/track";
import { Icon } from "./Icon";

const EXAMPLES = ["Tiffin service for students", "Handmade jewellery on Instagram", "Online yoga for beginners", "Wedding invitation videos", "Home tuition for class 10", "Reels editing for small shops", "Resume writing for freshers", "Organic snacks for kids", "WhatsApp reminders for clinics", "Festival gift hampers"];

// Saves what you type as an idea in this browser. Logged in, the dashboard opens and starts the check there.
// Otherwise the page stays, and a popup shows a part of the result and asks to sign in.
export function useStart() {
  const router = useRouter();
  return async (text: string, notes?: string) => {
    const { name, about } = splitIdea(text);
    if (!name) return;
    await whenReady();
    const id = addOwnIdea(name, [about, notes].filter(Boolean).join("\n\n"));
    if (id && accountsOn && !loggedIn()) return goLogin(id, true);
    if (id) askCheck(id);
    router.push("/app/idea-validator");
  };
}

// "big" is the box on the dashboard: taller, with a plus to attach and a round arrow to start.
export function IdeaInput({ big }: { big?: boolean }) {
  const start = useStart();
  const [text, setText] = useState("");
  const [example, setExample] = useState(0);
  const [doc, setDoc] = useState<{ name: string; text: string } | null>(null);
  const [busy, setBusy] = useState<"" | "file" | "ai">("");
  const [message, setMessage] = useState("");
  const box = useRef<HTMLTextAreaElement>(null), picker = useRef<HTMLInputElement>(null);

  // A new example every 3 seconds while the box is empty.
  useEffect(() => {
    if (text || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setExample(n => (n + 1) % EXAMPLES.length), 3000);
    return () => clearInterval(timer);
  }, [text]);
  const write = (value: string) => { setText(value.slice(0, IDEA_MAX)); box.current?.focus(); };

  async function attach(file: File | undefined) {
    if (!file) return;
    track("attach");
    setBusy("file"); setMessage("");
    const result = await readDocument(file);
    setBusy("");
    if ("error" in result) { setMessage(result.error); return; }
    setDoc({ name: file.name, text: result.text });
    if (!text.trim()) write(result.text.split("\n").find(line => line.trim().length > 3) ?? result.text.slice(0, 200));
    setMessage("Document added. Press Improve with AI to turn it into a clear idea, or press Start.");
  }
  async function improve() {
    if (!text.trim() && !doc) { setMessage("Type an idea or attach a document first."); box.current?.focus(); return; }
    track("improve");
    setBusy("ai"); setMessage("");
    try {
      const res = await fetch("/api/improve", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idea: text, document: doc?.text }) });
      const data = await res.json() as { idea?: string; error?: string };
      if (data.idea) { write(data.idea); requestAnimationFrame(() => { box.current?.setSelectionRange(0, 0); box.current?.scrollTo(0, 0); }); setMessage("Written by AI. The first line is the idea we check. Change anything that isn't right."); }
      else setMessage(data.error ?? "That didn't work. Try again.");
    } catch { setMessage("That didn't work. Look at your internet connection and try again."); }
    setBusy("");
  }

  const long = text.length > 90 || text.includes("\n");
  const tool = "flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 pb-1 pt-2 font-medium text-brand hover:bg-tint disabled:opacity-60";
  return (
    <div className={big ? "" : "mt-7 max-w-2xl"}>
      <form onSubmit={e => { e.preventDefault(); start(text, doc?.text); }} className={`${big ? "rounded-[28px] md:p-4" : "rounded-[22px]"} bg-paper p-2.5 text-left text-ink shadow-[0_0_0_1px_var(--color-line),0_18px_40px_-18px_rgb(var(--shade)_/_.4)] focus-within:outline-accent ${big ? "focus-within:outline-2" : "focus-within:outline-4"}`}>
        <div className="flex items-start gap-2">
          <textarea ref={box} rows={long ? 5 : big ? 3 : 1} data-long={long || undefined} value={text} onChange={e => setText(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} aria-label="What's on your mind?" placeholder={EXAMPLES[example]} required maxLength={IDEA_MAX} autoComplete="off" enterKeyHint="go"
            className={`${big ? "min-h-28" : ""} field-sizing-content max-h-56 min-w-0 overflow-y-auto overscroll-contain lg:max-h-40 flex-1 resize-none bg-transparent px-3 pb-1.5 pt-2.5 outline-none placeholder:text-[var(--hint)] ${long ? "text-base leading-relaxed md:text-lg" : "text-lg md:text-xl"}`} />
          {!text && <button type="button" onClick={() => { track("example"); write(EXAMPLES[example]); }} className={tool}>Use this</button>}
        </div>
        {doc && <p className="mx-2 mb-1 flex w-fit max-w-full items-center gap-2 rounded-md bg-tint px-3 pb-0.5 pt-1.5 text-base"><span className="truncate">{doc.name}</span><button type="button" aria-label={`Remove ${doc.name}`} onClick={() => { setDoc(null); setMessage(""); }} className="px-1 text-xl leading-none">×</button></p>}
        <div className="flex items-center gap-1">
          <input ref={picker} type="file" accept={DOCUMENTS} hidden onChange={e => { attach(e.target.files?.[0]); e.target.value = ""; }} />
          <button type="button" disabled={Boolean(busy)} onClick={() => picker.current?.click()} aria-label="Attach a document" className={tool}><Icon name={big ? "plus" : "clip"} className={big ? "size-6" : "size-5"} />{busy === "file" ? "Reading…" : !big && <span>Attach<span className="max-sm:hidden"> a document</span></span>}</button>
          <button type="button" disabled={Boolean(busy)} onClick={improve} aria-label="Improve with AI" className={tool}><Icon name="spark" />{busy === "ai" ? "Improving…" : <span>Improve<span className="max-sm:hidden"> with AI</span></span>}</button>
          {big ? <button aria-label="Check this idea" className="btn btn-main ml-auto size-12 shrink-0 p-0!"><Icon name="up" className="size-6" /></button> : <button className="btn btn-accent ml-auto shrink-0 whitespace-nowrap max-sm:px-4! sm:px-6! sm:text-lg">Start<span className="max-[430px]:hidden">&nbsp;my idea</span></button>}
        </div>
      </form>
      <p aria-live="polite" className="mt-3 min-h-6">{message}</p>
    </div>
  );
}

const TRY = ["Yoga course for beginners", "Wedding invitation videos", "Class 10 board exam notes", "Reels bundle for shops", "Excel templates"];
export function FooterIdea() {
  const start = useStart();
  return (
    <form action={data => start(String(data.get("thought") ?? ""))}>
      <label htmlFor="footer-idea" className="text-lg font-semibold">Have an idea? Test it</label>
      <input id="footer-idea" name="thought" placeholder="Type your idea" required maxLength={200} autoComplete="off" enterKeyHint="go" className="mt-3 block w-full rounded-md border border-white/35 bg-white/10 px-4 pb-2 pt-3 text-white placeholder:text-white/70" />
      <button className="btn btn-accent mt-3">Start my idea</button>
      <p className="mt-7 text-lg font-semibold">Or start with one of these</p>
      <div className="mt-3 flex flex-wrap gap-2">{TRY.map(text => <button key={text} type="button" onClick={() => start(text)} className="rounded-full bg-white/12 px-4 pb-1.5 pt-2.5 text-left leading-tight hover:bg-white/25">{text}</button>)}</div>
    </form>
  );
}
