"use client";

import Link from "next/link";
import { useState } from "react";
import { canScan, finishScan, startList, useChecks } from "@/lib/checks";
import { accountsOn, goLogin, useLoggedIn } from "@/lib/login";
import { usePlan } from "@/lib/plan";

const MOST = 100;
const read = (text: string) => [...new Set(text.split(/[\n,]+/).map(k => k.replace(/\s+/g, " ").trim().toLowerCase()).filter(k => k.length > 1 && k.length <= 80))];

// Runs a whole list of keywords through the extension.
export function ScanList() {
  const { extension, old, phone, list, listNote, busy } = useChecks();
  const login = useLoggedIn() === false && accountsOn, { data: plan } = usePlan();
  const [text, setText] = useState(""), [again, setAgain] = useState(false);
  const words = read(text), minutes = Math.max(1, Math.ceil(words.length / 5));
  const fill = async (name: "PAID" | "INDIA") => setText((await import("@/lib/keywordlists"))[name].join("\n"));
  const steps = Object.values(list ?? {});
  return (
    <section id="scan-list" className="sheet flex min-w-0 flex-col p-6">
      <h2 className="text-2xl">Scan many keywords</h2>
      {list ? (
        <>
          <p className="mt-2 text-soft">It runs in background tabs, so you can keep working. Keep this website open. Every keyword is saved as soon as it is read.</p>
          <ul aria-live="polite" className="my-4 grid gap-2">{steps.map((s, n) => <li key={n} className="rounded-xl bg-cream px-4 pb-2 pt-3 [overflow-wrap:anywhere]">{s}</li>)}</ul>
          <button className="btn mt-auto w-fit" onClick={finishScan}>Stop and keep what is done</button>
        </>
      ) : (
        <>
          <p className="mt-2 max-w-[62ch] text-soft">Type one keyword on each line, up to {MOST}. The extension reads Facebook ads, Google Search and Google Trends for each one, and the best become ideas here.</p>
          <textarea aria-label="Keywords to scan" rows={6} value={text} onChange={e => setText(e.target.value)} placeholder={"tiffin service\nwedding invitation video"} className="field mt-4 w-full" />
          <div className="mt-3 flex flex-wrap gap-2"><button className="btn" onClick={() => void fill("PAID")}>Software people pay for</button><button className="btn" onClick={() => void fill("INDIA")}>Popular in India</button></div>
          <label className="tick mt-4 w-fit"><input type="checkbox" checked={again} onChange={e => setAgain(e.target.checked)} /><span>Scan keywords I already have again</span></label>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {phone ? <p className="font-medium">This needs Chrome on a computer.</p>
              : login ? <button className="btn btn-main" onClick={() => goLogin("")}>Log in to scan</button>
              : !plan ? null
              : plan.locked ? <Link href="/app/billing" className="btn btn-main">Get a plan to scan</Link>
              : !extension ? <Link href="/extension" className="btn btn-main">Get the extension</Link>
              : <button className="btn btn-main" disabled={!words.length || words.length > MOST || old || Boolean(busy)} onClick={() => { if (canScan()) startList(words, again); else goLogin(""); }}>{words.length ? `Scan ${words.length} ${words.length === 1 ? "keyword" : "keywords"}` : "Scan keywords"}</button>}
            {words.length > 0 && <p className="text-soft">{words.length > MOST ? `That is ${words.length}. Take out ${words.length - MOST}.` : `It can take about ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`}</p>}
          </div>
        </>
      )}
      <p aria-live="polite" className={listNote ? "mt-4 font-medium" : ""}>{listNote}</p>
    </section>
  );
}
