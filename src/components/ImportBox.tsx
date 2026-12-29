"use client";

import Link from "next/link";
import { useState } from "react";
import { askResearch, forgetSent, useChecks } from "@/lib/checks";
import { parseResearchFile, type Run } from "@/lib/engine";
import { importRuns } from "@/lib/store";

export function ImportBox() {
  const { extension, old, sent, getting } = useChecks();
  const [message, setMessage] = useState("");
  const counted = ({ checked, found, added }: { checked: number; found: number; added: number }) => `Checked ${checked} keywords. ${found} had enough related ads, and ${added} new ideas were added.`;
  const add = (runs: Run[]) => setMessage(runs.length ? counted(importRuns(runs)) : "This file has no Facebook ads in it. Scan some keywords first.");
  async function pick(file: File | undefined) {
    if (!file) return;
    forgetSent();
    try { add(parseResearchFile(await file.text())); }
    catch (error) { setMessage(error instanceof Error ? error.message : "This file couldn't be read."); }
  }
  function get() { setMessage(""); askResearch(); }
  const answer = getting ? "Bringing in your research…" : sent === null ? message : sent === "slow" ? "The extension didn't answer. Open chrome://extensions, press the reload arrow on AI Idea Generator, reload this page and try again."
    : sent === "none" ? "The extension has no saved Facebook ads yet. Scan some keywords first." : counted(sent);
  return (
    <section id="add-research" className="sheet min-w-0 p-6">
      <h2 className="text-2xl">Add your research</h2>
      <p className="mt-2 max-w-[62ch] text-soft">{extension ? "Bring in every keyword you scanned with the extension: Facebook ads, Google Search and Google Trends. It stays in this browser." : <>Keywords you scan with our <Link href="/extension" className="underline">Chrome extension</Link> come here. You can also choose a research file you saved earlier. It is read in your browser and isn&apos;t uploaded.</>}</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {extension && <button className="btn btn-main" onClick={get} disabled={getting}>Get it from the extension</button>}
        <label className={`btn cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-cover ${extension ? "" : "btn-main"}`}>
          Choose research file
          <input type="file" accept=".json" className="sr-only" onChange={e => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
      </div>
      <p aria-live="polite" className={answer ? "mt-4 font-medium" : ""}>{answer || (extension && old ? "Your extension is an older version. Open chrome://extensions, press its reload arrow, then reload this page." : "")}{answer.startsWith("Checked") && <> <Link href="/app/projects" className="underline">See my ideas</Link></>}</p>
    </section>
  );
}
