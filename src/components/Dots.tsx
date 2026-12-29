"use client";

import { useEffect, useRef } from "react";

const STEP = 22, REACH = 150, PUSH = 16;

// The fine dots behind the public pages. They move away from the mouse and slide back. It only draws while the mouse
// moves, so a still page costs nothing. Without a mouse, or with less motion, the plain dots of globals.css stay.
export function Dots() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current, pen = el?.getContext("2d", { alpha: false });
    if (!el || !pen || !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let x = 0, y = 0, toX = 0, toY = 0, power = 0, to = 0, frame = 0;
    const draw = () => {
      frame = 0;
      x += (toX - x) * .16; y += (toY - y) * .16; power += (to - power) * .1;
      pen.fillStyle = "white"; pen.fillRect(0, 0, innerWidth, innerHeight);
      for (const near of [false, true]) {
        pen.fillStyle = near ? "rgb(0 0 0 / .38)" : "rgb(0 0 0 / .13)";
        for (let a = STEP / 2; a < innerWidth; a += STEP) for (let b = STEP / 2; b < innerHeight; b += STEP) {
          const dx = a - x, dy = b - y, far = Math.hypot(dx, dy) || 1, close = far < REACH ? (1 - far / REACH) * power : 0;
          if (close > .02 !== near) continue;
          const move = close * PUSH, size = near ? 1.6 + close * 1.4 : 1.6;
          pen.fillRect(a + dx / far * move - size / 2, b + dy / far * move - size / 2, size, size);
        }
      }
      if (Math.abs(toX - x) + Math.abs(toY - y) > .4 || Math.abs(to - power) > .01) frame = requestAnimationFrame(draw);
    };
    const go = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const fit = () => { const sharp = Math.min(2, devicePixelRatio); el.width = innerWidth * sharp; el.height = innerHeight * sharp; pen.setTransform(sharp, 0, 0, sharp, 0, 0); go(); };
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; if (!power && !to) { x = e.clientX; y = e.clientY; } toX = e.clientX; toY = e.clientY; to = 1; go(); };
    const leave = () => { to = 0; go(); };
    fit();
    addEventListener("resize", fit); addEventListener("pointermove", move, { passive: true }); document.documentElement.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(frame); removeEventListener("resize", fit); removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave); };
  }, []);
  return <canvas ref={canvas} aria-hidden="true" width="0" height="0" className="no-print pointer-events-none fixed inset-0 -z-1 h-dvh w-screen" />;
}
