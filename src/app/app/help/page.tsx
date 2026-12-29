"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import { usePages } from "@/components/Pages";
import { StarRow, Thread } from "@/components/Thread";
import { SUN } from "@/components/Tiles";
import { FAQ } from "@/lib/content";
import { useChecks } from "@/lib/checks";
import { KINDS, MOST, type Kind, type Ticket } from "@/lib/desk";
import { desk, useMessages } from "@/lib/messages";
import { track } from "@/lib/track";

const ICONS: Record<Kind, string> = { feature: "bulb", problem: "warning", rating: "heart", question: "question" };
const HINT: Record<Kind, string> = { feature: "Tell us what is missing", problem: "Something doesn't work", rating: "One to five stars", question: "We reply on this page" };
const ASK: Record<Kind, string> = { feature: "What should we add?", problem: "What went wrong?", rating: "Tell us why (you can leave this empty)", question: "What do you want to know?" };

function Send() {
  const { extension } = useChecks();
  const [kind, setKind] = useState<Kind>("feature");
  const [stars, setStars] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");
  async function send() {
    setBusy(true); setSaid("");
    const error = await desk("new", { kind, stars, text, extension, device: innerWidth < 768 ? "Phone" : "Computer" });
    setBusy(false);
    if (error) { setSaid(error); return; }
    track("message", KINDS[kind]);
    setText(""); setStars(0); setSaid("Sent. Our reply will show on this page, and you'll see a notice in your dashboard.");
  }
  return (
    <form className="contents" onSubmit={e => { e.preventDefault(); void send(); }}>
      <fieldset className="xl:col-span-2">
        <legend className="sr-only">What is it about?</legend>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {(Object.keys(KINDS) as Kind[]).map(k => <label key={k} className={`relative flex cursor-pointer flex-col rounded-2xl p-4 pb-3 leading-snug lift-sm has-focus-visible:outline-3 has-focus-visible:outline-cover ${kind === k ? SUN : "bg-paper hover:bg-tint/40"}`}><input type="radio" name="kind" className="sr-only" checked={kind === k} onChange={() => { setKind(k); setSaid(""); }} /><span className={`mb-3 grid size-10 place-items-center rounded-full text-brand ${kind === k ? "bg-paper" : "bg-page"}`}><Icon name={ICONS[k]} /></span><strong className="text-lg font-semibold">{KINDS[k]}</strong><span className={kind === k ? "" : "text-soft"}>{HINT[k]}</span></label>)}
        </div>
      </fieldset>
      <div className="grid content-start gap-4 rounded-2xl bg-paper p-5 lift-sm">
      {kind === "rating" && (
        <fieldset><legend className="font-medium">Your rating</legend>
          <div className="mt-1 flex">{[1, 2, 3, 4, 5].map(n => <label key={n} className={`relative cursor-pointer rounded-md px-1 text-5xl leading-none [-webkit-text-stroke:1px_#b98500] has-focus-visible:outline-3 has-focus-visible:outline-cover ${n <= stars ? "text-[#ffc800]" : "text-transparent"}`}><input type="radio" name="stars" className="sr-only" aria-label={`${n} of 5 stars`} checked={stars === n} onChange={() => setStars(n)} />★</label>)}</div>
        </fieldset>
      )}
      <label className="font-medium">{ASK[kind]}<textarea rows={4} maxLength={MOST} required={kind !== "rating"} className="field mt-1 block w-full" value={text} onChange={e => setText(e.target.value)} /></label>
      <p className="text-base text-soft">We also get told if you use a phone or a computer, and if you have our Chrome extension. Please don&apos;t send passwords or card numbers.</p>
      <div className="flex flex-wrap items-center gap-4"><button className="btn btn-accent btn-lg" disabled={busy || (kind === "rating" && !stars)}>{busy ? "Sending…" : "Send"}</button><p aria-live="polite" className="min-w-0 flex-1 basis-60 font-medium">{said}</p></div>
      </div>
    </form>
  );
}

function Mine({ ticket }: { ticket: Ticket }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const last = ticket.notes.at(-1);
  return (
    <li className="rounded-xl bg-page p-4">
      <button aria-expanded={open} onClick={() => { setOpen(!open); if (!open && ticket.userNew) void desk("seen", { id: ticket.id }); }} className="flex w-full items-center gap-3 text-left">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-paper text-brand"><Icon name={ICONS[ticket.kind]} /></span>
        <span className="min-w-0 flex-1 pt-1 leading-snug"><strong className="block font-semibold">{KINDS[ticket.kind]}</strong><span className="block truncate text-soft">{last?.text ?? `${ticket.stars} of 5 stars`}</span></span>
        <span className={`shrink-0 rounded-full px-3 pb-0.5 pt-1.5 text-base font-semibold ${ticket.userNew ? "bar-accent" : "bg-tint"}`}>{ticket.userNew ? "New" : !ticket.open ? "Closed" : last?.from === "admin" ? "Replied" : "Sent"}</span>
      </button>
      {open && <div className="mt-5 border-t border-line pt-5">
        <Thread ticket={ticket} me="user" />
        {ticket.open ? (
          <form className="mt-5 grid gap-3" onSubmit={async e => { e.preventDefault(); setBusy(true); const problem = await desk("reply", { id: ticket.id, text }); setBusy(false); setError(problem); if (!problem) setText(""); }}>
            <label className="font-medium">Your reply<textarea rows={2} required maxLength={MOST} className="field mt-1 block w-full" value={text} onChange={e => setText(e.target.value)} /></label>
            <div className="flex items-center gap-4"><button className="btn btn-main" disabled={busy}>Send reply</button><p aria-live="polite">{error}</p></div>
          </form>
        ) : <p className="mt-5 text-soft">This message is closed. If you need more help, send a new one.</p>}
      </div>}
    </li>
  );
}

export default function Help() {
  const { tickets, open, ready } = useMessages();
  const { rows, bar } = usePages(tickets);
  const rated = tickets.find(t => t.kind === "rating");
  return (
    <>
      <div className="grid items-start gap-3 xl:grid-cols-[3fr_2fr]">
        {open ? <Send /> : <p className="rounded-2xl bg-paper p-5 lift-sm">We aren&apos;t taking new messages right now. You can still reply to the ones you sent.</p>}
        <div className="grid min-w-0 gap-3">
        <section className="min-w-0 rounded-2xl bg-paper p-5 lift-sm">
          <h2 className="text-xl">Your messages</h2>
          {rated && <p className="mt-2 flex items-center gap-2"><span className="pt-1">Your rating</span><StarRow stars={rated.stars} /></p>}
          {tickets.length ? <ul className="mt-3 grid gap-2">{rows.map(t => <Mine key={t.id} ticket={t} />)}</ul> : <p className="mt-2 text-soft">{ready ? "Nothing sent yet. Messages are linked to this browser, so open this page here to see our replies." : "Loading…"}</p>}
          {bar}
        </section>
        <section className="min-w-0 rounded-2xl bg-paper p-5 lift-sm">
          <h2 className="mb-2 text-xl">Quick answers</h2>
          <div className="grid gap-1.5">{FAQ.slice(0, 4).map(([q, a]) => <details key={q} className="tile rounded-xl px-4 pb-2 pt-3"><summary className="cursor-pointer font-medium">{q}</summary><p className="mt-1 leading-snug">{a}</p></details>)}</div>
        </section>
        </div>
      </div>
    </>
  );
}
