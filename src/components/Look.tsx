"use client";

import { useEffect, useRef, useState } from "react";
import { COLORS, NONE, setLook, SIZES, useLook, type Look as Choice } from "@/lib/look";
import { GRADIENTS, LOOK_ON } from "@/lib/lookstart";
import { Icon } from "./Icon";

const MODES: [Choice["mode"], string, string][] = [["light", "Light", "sun"], ["dark", "Dark", "moon"], ["device", "Same as device", "slides"]];
const FOUR = "conic-gradient(#ea4335 0 25%, #fbbc04 0 50%, #34a853 0 75%, #4285f4 0)";
const PICK = "relative cursor-pointer rounded-xl bg-wash text-center font-semibold leading-tight has-checked:bg-cover has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand";

// The button that opens the pop-up where people choose the colour, the text size, and light or dark.
export function Look({ className = "bg-paper hover:bg-tint" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  if (!LOOK_ON) return null;
  return (
    <>
      <button type="button" aria-label="Colour, text size and dark mode" title="Colour, text size and dark mode" aria-haspopup="dialog" onClick={() => setOpen(true)} className={`no-print grid size-10 shrink-0 place-items-center rounded-full ${className}`}><Icon name="palette" className="size-5" /></button>
      {open && <Popup close={() => setOpen(false)} />}
    </>
  );
}

// Every choice shows on the page at once, so the page behind stays clear.
function Popup({ close }: { close: () => void }) {
  const box = useRef<HTMLDialogElement>(null), look = useLook(), own = look.color.startsWith("#") && !COLORS.some(c => c[1] === look.color);
  useEffect(() => { const dialog = box.current; dialog?.showModal(); return () => dialog?.close(); }, []);
  return (
    <dialog ref={box} aria-labelledby="look-title" onClose={() => { if (!box.current?.open) close(); }} onClick={e => { if (e.target === box.current) box.current.close(); }}
      className="no-print fixed inset-auto bottom-4 right-4 m-0 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[25rem] overflow-y-auto rounded-3xl bg-paper p-0 text-left text-base font-normal text-ink shadow-[0_24px_60px_-12px_rgb(0_0_0/.5)] outline-none [--focus:var(--color-brand)] backdrop:bg-black/20 md:bottom-auto md:top-4">
      <div className="p-5">
        <div className="flex items-center justify-between gap-3"><h2 id="look-title" className="text-2xl">Make it yours</h2><button type="button" autoFocus aria-label="Close" onClick={() => box.current?.close()} className="grid size-9 place-items-center rounded-full bg-wash hover:bg-tint"><svg viewBox="0 0 12 12" className="w-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m1 1 10 10M11 1 1 11" /></svg></button></div>
        <fieldset className="mt-4"><legend className="mb-2 font-semibold">Light or dark</legend>
          <div className="grid grid-cols-3 gap-2">{MODES.map(([id, name, icon]) => <label key={id} className={`${PICK} flex flex-col items-center gap-1 px-2 pb-2 pt-3`}><input type="radio" name="look-mode" className="sr-only" checked={look.mode === id} onChange={() => setLook({ mode: id })} /><Icon name={icon} className="size-6" />{name}</label>)}</div>
        </fieldset>
        <fieldset className="mt-5"><legend className="mb-2 font-semibold">Colour</legend>
          <div className="grid grid-cols-4 gap-x-2 gap-y-3">
            {COLORS.map(([name, id]) => <label key={id} className="cursor-pointer text-center leading-tight"><input type="radio" name="look-color" className="peer sr-only" checked={look.color === id} onChange={() => setLook({ color: id })} /><span aria-hidden="true" className="mx-auto mb-1.5 block size-11 rounded-full border-3 border-paper outline-offset-0 peer-checked:outline-3 peer-checked:outline-ink peer-focus-visible:outline-3 peer-focus-visible:outline-brand" style={{ border: id ? undefined : "2px solid var(--color-edge)", background: id === "" ? "white" : id === "google" ? FOUR : id === "purple" ? "#5000b3" : id }} />{name}</label>)}
            <label className="relative cursor-pointer text-center leading-tight"><input type="color" aria-label="Choose your own colour" value={own ? look.color : "#1967d2"} onChange={e => setLook({ color: e.target.value })} className="peer absolute inset-x-0 top-0 mx-auto size-11 cursor-pointer opacity-0" /><span aria-hidden="true" className={`mx-auto mb-1.5 grid size-11 place-items-center rounded-full border-3 border-paper peer-focus-visible:outline-3 peer-focus-visible:outline-brand ${own ? "outline-3 outline-ink" : ""}`} style={{ background: own ? look.color : "conic-gradient(from 0deg, red, yellow, lime, cyan, blue, magenta, red)" }}><span className="grid size-5 place-items-center rounded-full bg-white text-lg font-bold leading-none text-[#202124]"><span className="pt-1">+</span></span></span>Your own</label>
          </div>
          <p id="look-two" className="mb-2 mt-4 font-semibold">Two colours</p>
          <div role="group" aria-labelledby="look-two" className="grid grid-cols-7 gap-2">{Object.entries(GRADIENTS).map(([id, [name, top, middle, bottom]]) => <label key={id} title={name} className="cursor-pointer"><input type="radio" name="look-color" aria-label={name} className="peer sr-only" checked={look.color === id} onChange={() => setLook({ color: id })} /><span aria-hidden="true" className="mx-auto block h-24 w-8 rounded-full border-3 border-paper peer-checked:outline-3 peer-checked:outline-ink peer-focus-visible:outline-3 peer-focus-visible:outline-brand" style={{ background: `linear-gradient(${top}, ${middle}, ${bottom}) border-box` }} /></label>)}</div>
        </fieldset>
        <fieldset className="mt-5"><legend className="mb-2 font-semibold">Text size</legend>
          <div className="grid grid-cols-4 gap-2">{SIZES.map(([name, size], n) => <label key={name} className={`${PICK} flex flex-col items-center justify-end px-1 pb-2 pt-2 text-[14px]`}><input type="radio" name="look-size" className="sr-only" checked={look.size === size} onChange={() => setLook({ size })} /><span aria-hidden="true" className="font-bold leading-none" style={{ fontSize: 17 + n * 5 }}>A</span><span className="mt-1">{name}</span></label>)}</div>
        </fieldset>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><button type="button" className="font-semibold text-brand underline disabled:no-underline" disabled={look.color === NONE.color && look.size === NONE.size && look.mode === NONE.mode} onClick={() => setLook(null)}>Go back to our design</button><button type="button" className="btn btn-main" onClick={() => box.current?.close()}>Done</button></div>
      </div>
    </dialog>
  );
}
