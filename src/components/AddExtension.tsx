"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { askCheck, useChecks } from "@/lib/checks";
import { EXT_FILE, STORE_URL, setSetup, useSetup, type Setup } from "@/lib/setup";
import { useOpenIdea } from "@/lib/store";
import { track } from "@/lib/track";
import { Icon } from "./Icon";

const ADDRESS = "chrome://extensions";
const later = () => setSetup("");

// After a payment, and from "Add our Chrome extension": how to add it, over the blurred page.
// The extension reloads this page when it is added (extension/background.js), so the last step appears by itself.
export function AddExtension() {
  const setup = useSetup(), { extension, busy, view } = useChecks(), idea = useOpenIdea(), router = useRouter(), [waited, setWaited] = useState(false);
  // The extension is there and we know nothing about this idea yet: scan it without asking for one more click.
  const go = setup && extension && !busy && idea?.check && !idea.check.locked && !idea.evidence ? idea.id : "";
  useEffect(() => { if (go) { later(); askCheck(go, true); router.push("/app/idea-validator"); } }, [go, router]);
  // The extension needs a moment to answer after the page loads.
  useEffect(() => { if (!setup) return; const timer = setTimeout(() => setWaited(true), 700); return () => clearTimeout(timer); }, [setup]);
  if (!setup || go || (extension ? Boolean(busy) || view === idea?.id && Boolean(idea) : !waited)) return null;
  return <Box setup={setup} />;
}

function Box({ setup }: { setup: Setup }) {
  const { extension, phone, busy } = useChecks(), idea = useOpenIdea(), router = useRouter();
  const box = useRef<HTMLDialogElement>(null), [copied, setCopied] = useState("");
  useEffect(() => { const dialog = box.current; dialog?.showModal(); dialog?.focus(); return () => dialog?.close(); }, []);

  async function copy() {
    try { await navigator.clipboard.writeText(ADDRESS); setCopied(`Copied ${ADDRESS}. Paste it in a new tab.`); } catch { setCopied(`Type ${ADDRESS} in a new tab.`); }
  }
  function start() {
    later();
    if (idea) askCheck(idea.id, true);
    router.push(idea ? "/app/idea-validator" : "/app/ideas");
  }
  const title = extension ? "Your extension is ready" : phone ? "Now open this on a computer" : "Now add our Chrome extension";
  const steps: [string, React.ReactNode][] = [
    ["Download the file", <a key="get" href={EXT_FILE} download className="btn btn-main" onClick={() => { track("unlock", "extension file"); void copy(); }}>Download</a>],
    ["Unzip it. On Windows, right-click it and choose Extract All.", null],
    [`Open ${ADDRESS} in a new tab and turn on Developer mode. The address is copied for you.`, <button key="copy" type="button" className="btn" onClick={() => void copy()}>Copy again</button>],
    ["Press Load unpacked and choose the folder you unzipped.", null],
  ];
  return (
    <dialog ref={box} tabIndex={-1} aria-labelledby="add-extension-title" onCancel={e => { e.preventDefault(); later(); }}
      className="no-print m-auto max-h-[94dvh] w-[calc(100%-2rem)] max-w-[600px] overflow-y-auto rounded-3xl bg-paper p-0 text-base text-ink shadow-[0_30px_60px_-20px_rgb(20_0_50/.6)] outline-none backdrop:bg-night/45 backdrop:backdrop-blur-md">
      <div className="bg-sun p-5 sm:px-7">
        <div className="flex items-start justify-between gap-4">
          <p className="flex items-center gap-2.5 text-lg font-semibold">{setup === "paid" && <><span className="grid size-7 place-items-center rounded-full bg-cover text-white"><Icon name="tick" className="size-4" /></span><span className="pt-1">Payment done</span></>}</p>
          <button type="button" aria-label="Close" onClick={later} className="-mr-2 -mt-1 grid size-10 shrink-0 place-items-center rounded-full text-3xl leading-none hover:bg-white/50">×</button>
        </div>
        <h2 id="add-extension-title" aria-live="polite" className="text-4xl">{title}</h2>
        <p className="mt-1 text-lg leading-snug">{extension ? "It runs in background tabs for a few minutes. You can keep working." : phone ? "The extension can't run on a phone. Log in with the same account in Chrome on a computer, and add it there." : "It reads today's Facebook ads, Google Search and Google Trends for your idea."}</p>
      </div>
      <div className="p-5 sm:px-7">
        {!extension && !phone && <>
          {STORE_URL ? <a href={STORE_URL} target="_blank" className="btn btn-main btn-lg w-full">Add to Chrome</a> : <ol className="grid gap-2.5">{steps.map(([text, act], n) => (
            <li key={text} className="flex min-h-14 items-center gap-3 rounded-2xl bg-lilac px-3.5 py-2 max-sm:flex-wrap">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-cover pt-1 font-bold leading-none text-white">{n + 1}</span><span className="min-w-0 flex-1 pt-1 leading-snug">{text}</span>{act}
            </li>))}</ol>}
          <p role="status" className={copied ? "mt-2 text-center font-semibold" : ""}>{copied}</p>
          <p className="mt-3 flex items-center justify-center gap-2.5"><i aria-hidden="true" className="size-3 rounded-full bg-accent motion-safe:animate-pulse" />Waiting for the extension. When it is added, this page goes on by itself.</p>
        </>}
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          {extension ? <button type="button" className="btn btn-main btn-lg flex-1" disabled={Boolean(busy)} onClick={start}>{busy ? "One moment…" : idea ? "Scan my idea now" : "Choose an idea to scan"}</button>
            : !phone && <button type="button" className="btn" onClick={() => location.reload()}>I&apos;ve added it</button>}
          <button type="button" className={phone && !extension ? "btn btn-main" : "btn"} onClick={later}>{phone && !extension ? "OK" : "Later"}</button>
        </div>
      </div>
    </dialog>
  );
}
