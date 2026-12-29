"use client";

import { useState } from "react";
import { track } from "@/lib/track";
import { Icon } from "./Icon";

const TOPICS = ["A question", "Build my idea for me", "A payment", "Something doesn't work", "Something else"];

// Opens WhatsApp with the message already written. The person presses Send there, so nothing is sent or saved by this page.
export function WhatsAppForm({ phone }: { phone: string }) {
  const [link, setLink] = useState("");
  function send(data: FormData) {
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const text = [`Hello, I'm ${value("name")}.`, `My number: ${value("phone")}`, `About: ${value("topic")}`, "", value("message")].join("\n");
    const url = `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
    track("message", "whatsapp"); setLink(url);
    window.open(url, "_blank", "noopener");
  }
  // onSubmit, not action: the texts must stay in the form in case WhatsApp doesn't open.
  return (
    <form onSubmit={e => { e.preventDefault(); send(new FormData(e.currentTarget)); }} className="grid gap-5 md:grid-cols-2">
      <label className="font-semibold">Your name<input name="name" required maxLength={80} autoComplete="name" className="field mt-1 block w-full text-lg" /></label>
      <label className="font-semibold">Your number<input name="phone" type="tel" inputMode="tel" required pattern="[+0-9 \-]{8,17}" title="Numbers only, for example 98765 43210" maxLength={17} autoComplete="tel" className="field mt-1 block w-full text-lg" /></label>
      <label className="font-semibold md:col-span-2">What is it about?<select name="topic" className="field mt-1 block w-full text-lg">{TOPICS.map(t => <option key={t}>{t}</option>)}</select></label>
      <label className="font-semibold md:col-span-2">Your message<textarea name="message" required rows={5} maxLength={1500} className="field mt-1 block w-full text-lg" /></label>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 md:col-span-2">
        <button className="btn btn-main btn-lg gap-2"><Icon name="chat" className="mb-1 size-5" />Send on WhatsApp</button>
        <p aria-live="polite" className="min-w-0 flex-1 basis-60">{link ? <>Now press Send in WhatsApp. If it didn&apos;t open, <a href={link} target="_blank" rel="noopener" className="font-semibold underline">open it here</a>.</> : "WhatsApp opens with your message ready. You press Send there."}</p>
      </div>
    </form>
  );
}
