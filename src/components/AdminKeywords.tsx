"use client";

import { useState } from "react";

const START = [
  { name: "Ready-to-pay software", words: "gst billing software price\nwhatsapp crm pricing\nsalon software price\ngym management software price\nquotation software price" },
  { name: "Invitations and events", words: "wedding invitation video\nbirthday invitation video\nmarriage biodata\nphotographer crm cost" },
  { name: "Exams and study", words: "class 10 board exam\ncbse sample paper\nneet preparation\nssc cgl" },
];

export function AdminKeywords() {
  const [lists, setLists] = useState(START);
  const [open, setOpen] = useState(0);
  const count = (words: string) => new Set(words.split("\n").map(w => w.trim().toLowerCase()).filter(Boolean)).size;
  const change = (part: Partial<(typeof START)[number]>) => setLists(lists.map((l, n) => (n === open ? { ...l, ...part } : l)));
  return (
    <>
      <div className="grid items-start gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div>
          <ul className="grid gap-1.5">
            {lists.map((l, n) => (
              <li key={n}><button onClick={() => setOpen(n)} aria-current={n === open ? "true" : undefined} className={`w-full rounded-xl px-4 pb-2 pt-3 text-left ${n === open ? "bg-accent/60" : "bg-paper hover:bg-tint"}`}><span className="font-semibold">{l.name || "Untitled list"}</span><br /><span className="text-soft">{count(l.words)} keywords</span></button></li>
            ))}
          </ul>
          <button className="btn mt-4" onClick={() => { setLists([...lists, { name: "New list", words: "" }]); setOpen(lists.length); }}>Add list</button>
        </div>
        <div className="sheet grid gap-4 p-6">
          <label className="font-medium">List name<input className="field mt-1 block w-full" value={lists[open].name} onChange={e => change({ name: e.target.value })} /></label>
          <label className="font-medium">Keywords, one per line<textarea rows={12} className="field mt-1 block w-full" value={lists[open].words} onChange={e => change({ words: e.target.value })} /></label>
        </div>
      </div>
    </>
  );
}
