"use client";

import { useEffect } from "react";

// Ten short lines around the middle of the bulb pointer. White under orange, so they show on every background.
const LINES = Array.from({ length: 10 }, (_, n) => `<path d="M36 16V6" transform="rotate(${n * 36} 36 36)"/>`).join("");
const BURST = `<svg viewBox="0 0 72 72" stroke-linecap="round"><g stroke="#fff" stroke-width="6">${LINES}</g><g stroke="#ff9d00" stroke-width="3">${LINES}</g></svg>`;
const TEXT_FIELD = 'input:not([type="checkbox"], [type="radio"], [type="range"], [type="file"], [type="button"], [type="submit"], [type="reset"], [type="color"]), textarea, [contenteditable="true"]';

// The bulb pointer shines for half a second when a mouse button is pressed outside text fields.
export function ClickGlow() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const shine = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button) return;
      if (e.target instanceof Element && e.target.closest(TEXT_FIELD)) return;
      const glow = document.createElement("i");
      glow.className = "click-glow no-print";
      glow.setAttribute("aria-hidden", "true");
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
      glow.innerHTML = BURST;
      glow.onanimationend = () => glow.remove();
      document.body.append(glow);
    };
    addEventListener("pointerdown", shine);
    return () => removeEventListener("pointerdown", shine);
  }, []);
  return null;
}
