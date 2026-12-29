"use client";

import { useEffect, useRef, useState } from "react";

const safe = (s: string) => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);

// A template you fill in on the page. What you type is kept in this browser only.
export function FillIn({ slug, name, parts }: { slug: string; name: string; parts: readonly (readonly [string, string])[] }) {
  const key = `ideacheck.template.${slug}`;
  const form = useRef<HTMLFormElement>(null);
  const [message, setMessage] = useState("");
  const boxes = () => [...form.current!.querySelectorAll("textarea")];
  useEffect(() => {
    try { (JSON.parse(localStorage.getItem(key) ?? "[]") as string[]).forEach((text, n) => { const box = boxes()[n]; if (box && !box.value) box.value = text; }); } catch { /* start empty */ }
  }, [key]);
  const keep = () => { try { localStorage.setItem(key, JSON.stringify(boxes().map(b => b.value))); } catch { setMessage("This browser isn't saving your text, so copy it before you leave."); } };
  const filled = () => parts.map(([title, hint], n) => [title, boxes()[n].value.trim() || hint] as const);
  async function copy() {
    const text = `${name}\n\n${filled().map(([title, body]) => `${title}\n${body}`).join("\n\n")}`;
    try { await navigator.clipboard.writeText(text); setMessage("Copied."); } catch { setMessage("Your browser blocked copying. Use Download for Word."); }
  }
  function word() {
    const html = `<html><head><meta charset="utf-8"><title>${safe(name)}</title></head><body style="font-family:Calibri,sans-serif"><h1>${safe(name)}</h1>${filled().map(([title, body]) => `<h2>${safe(title)}</h2><p>${safe(body).replace(/\n/g, "<br>")}</p>`).join("")}</body></html>`;
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([html], { type: "application/msword" })), download: `${slug}.doc` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    setMessage("Downloaded. Empty parts keep their hint.");
  }
  return (
    <form ref={form} onSubmit={e => e.preventDefault()} onChange={keep}>
      <ol className="grid gap-x-6 gap-y-5 md:grid-cols-2">
        {parts.map(([title, hint]) => <li key={title} className="md:last:odd:col-span-2"><label className="text-xl font-semibold">{title}<textarea rows={3} placeholder={hint} className="field mt-1.5 block w-full text-lg font-normal" /></label></li>)}
      </ol>
      <div className="mt-7 flex flex-wrap gap-3"><button type="button" onClick={word} className="btn btn-accent btn-lg">Download for Word</button><button type="button" onClick={copy} className="btn btn-lg">Copy text</button></div>
      <p aria-live="polite" className="mt-3 text-soft">{message || "Your text is saved in this browser only."}</p>
    </form>
  );
}
