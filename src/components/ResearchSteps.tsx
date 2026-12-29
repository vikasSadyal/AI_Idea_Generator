"use client";

import { askCheck, scanned, useChecks } from "@/lib/checks";
import type { Idea } from "@/lib/engine";
import { accountsOn, goLogin, useLoggedIn } from "@/lib/login";
import { stages } from "@/lib/report";
import { setSetup } from "@/lib/setup";
import { openPart } from "./ReportParts";

// Brings the person to the AI box of the open tool, and starts it when an AI is switched on.
export function startAi() {
  const full = document.getElementById("ai-full"); // on the validator the whole report is written at once
  if (full) { full.scrollIntoView({ block: "center" }); full.click(); return; }
  document.getElementById("ai-box")?.scrollIntoView({ block: "center" });
  document.getElementById("ai-write")?.click();
}

// What to do now, in one card: quick check, scan with the extension, AI, and then the steps with customers.
export function NextStep({ idea, small, children }: { idea: Idea; small?: boolean; children?: React.ReactNode }) {
  const { extension, old, phone, busy } = useChecks();
  const login = useLoggedIn() === false && accountsOn;
  const quick = Boolean((idea.check && !idea.check.locked) || idea.evidence), full = scanned(idea), open = full || (phone && quick), written = Boolean(idea.deep) || Object.keys(idea.written ?? {}).length > 0;
  const missed = !phone && idea.check?.kind === "live" && !idea.evidence;
  const step = stages(idea).find(s => !s.done);
  const button = (text: string, go: () => void) => <button className="btn btn-main" disabled={Boolean(busy)} onClick={go}>{text}</button>;
  const now = !quick ? { name: "Check the idea", text: "It takes a few seconds.", act: button("Start the quick check", () => askCheck(idea.id)) }
    : login && !(open && written) ? { name: "Log in for the full scan", text: "The next steps need a free account. You come back to this idea.", act: button("Log in", () => goLogin(idea.id)) }
    : !open && extension ? { name: "Scan fresh ads", text: old ? "Your extension is an older version. Press its reload arrow in chrome://extensions, then reload this page." : "It runs in background tabs for a few minutes. You can keep working.", act: button("Scan now", () => askCheck(idea.id, true)) }
    : !open ? { name: "Add our Chrome extension", text: "It reads today's Facebook ads, Google Search and Google Trends for this idea.", act: <button className="btn btn-main" onClick={() => setSetup("asked")}>Add it now</button> }
    : missed ? { name: "Scan again to get the score", text: `${idea.check?.trend || idea.check?.google ? "Google was read, but Facebook wasn't. " : ""}The score, sellers and prices come from Facebook.`, act: extension ? button("Scan again", () => askCheck(idea.id, true)) : <button className="btn btn-main" onClick={() => setSetup("asked")}>Add our extension</button> }
    : !written ? { name: "Let AI read the research", text: full ? "It gets your ads, Google Search and Google Trends." : "It gets our saved research. A scan on a computer gives a better result.", act: button("Write the full report", startAi) }
    : null;
  if (small) return now && (
    <section aria-label="Next step" className="board mb-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl px-4 py-3">
      <p className="min-w-0 flex-1 basis-72 pt-1"><strong className="font-semibold">{now.name}.</strong> <span className="text-soft">{now.text}</span></p><div className="flex flex-wrap gap-2">{now.act}</div>
    </section>
  );
  return (
    <section aria-label="Do this now" className="flex min-w-0 flex-col rounded-3xl bg-paper p-6 lift-sm">
      <h2 className="text-xl">Do this now</h2>
      <p className="mt-3 text-2xl font-semibold leading-tight text-brand">{now?.name ?? step?.name ?? "All six steps are done"}</p>
      <p className="mb-4 mt-1 text-soft">{now?.text ?? (step ? "Open it, and type what you find out." : "Keep selling, and scan the market again in a month.")}</p>
      {children}
      <div className="mt-auto flex flex-wrap gap-2">{now?.act}{step && step.at !== "score" && <button className={now ? "btn" : "btn btn-main"} onClick={() => openPart(step.at)}>{now ? `Or: ${step.name.toLowerCase()}` : "Open this step"}</button>}</div>
    </section>
  );
}
