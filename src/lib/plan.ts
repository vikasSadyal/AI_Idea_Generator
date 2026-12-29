"use client";

import { useState, useSyncExternalStore } from "react";
import { PLANS } from "./content";
import { setSetup } from "./setup";
import { track } from "./track";
import { viewing } from "./viewing";

// The person's plan, and buying one with Razorpay. The Billing page and the page that opens a result both use this.
export type Receipt = { id: string; plan: string; amount: number; status: string; at: string; number: string; test: boolean };
export type Mine = { plan: { name: string; until: string } | null; payments: Receipt[] };
export type Answer = Mine & { test: boolean; buy: string[]; locked: boolean };
type Checkout = { open: () => void; on: (event: "payment.failed", then: (e: { error?: { description?: string } }) => void) => void };
type Razorpay = new (options: object) => Checkout;

async function ask<T>(body: object): Promise<T> {
  const res = await fetch("/api/pay", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => null) as (T & { error?: string }) | null;
  if (!res.ok || !data) throw new Error(data?.error ?? "That didn't work. Please try again.");
  return data;
}

// "locked" says what the page shows. The server decides by itself what it gives (lib/pay.ts).
type State = { data: Answer | null; failed: boolean };
const initial: State = { data: null, failed: false };
let state = initial, started = false;
const listeners = new Set<() => void>();
const set = (next: State) => { state = next; listeners.forEach(l => l()); };
export async function loadPlan() {
  started = true;
  if (viewing()) return set({ data: { plan: null, payments: [], test: false, buy: [], locked: false }, failed: false }); // an admin looking at somebody's account
  try { set({ data: await ask<Answer>({ do: "mine" }), failed: false }); } catch { set({ data: state.data, failed: true }); }
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) void loadPlan();
  return () => { listeners.delete(listener); };
}
export const usePlan = () => useSyncExternalStore(subscribe, () => state, () => initial);

// Razorpay's own payment window. It is loaded only when somebody presses Pay.
const loadWindow = () => new Promise<Razorpay>((done, fail) => {
  const ready = () => (window as { Razorpay?: Razorpay }).Razorpay, now = ready();
  if (now) return done(now);
  const script = document.createElement("script"), lost = () => { script.remove(); fail(new Error("Razorpay didn't open. Look at your internet connection and try again.")); };
  script.src = "https://checkout.razorpay.com/v1/checkout.js"; script.onerror = lost;
  script.onload = () => { const made = ready(); if (made) done(made); else lost(); };
  document.body.appendChild(script);
});

export function useBuy() {
  const [busy, setBusy] = useState(""), [message, setMessage] = useState("");
  async function pay(plan: string, then?: () => void) {
    setBusy(plan); setMessage("");
    const stop = (text: string) => { setMessage(text); setBusy(""); };
    try {
      const order = await ask<{ order: string; amount: number; key: string; name: string; email: string }>({ do: "start", plan }), Window = await loadWindow();
      const box = new Window({
        key: order.key, order_id: order.order, amount: order.amount, currency: "INR", name: "AI Idea Generator", description: plan === PLANS[2].name ? plan : `${plan}, 30 days`,
        prefill: { name: order.name, email: order.email }, theme: { color: "#5000b3" },
        modal: { ondismiss: () => setBusy("") },
        handler: async (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          setMessage("Checking your payment…");
          try {
            const now = await ask<Mine>({ do: "confirm", order: r.razorpay_order_id, payment: r.razorpay_payment_id, signature: r.razorpay_signature });
            track("pay", "done");
            stop(`Thank you. "${plan}" is on.`);
            if (state.data) set({ data: { ...state.data, ...now, locked: state.data.locked && !now.plan }, failed: false }); else void loadPlan();
            if (then) then(); else setSetup("paid"); // next: add the Chrome extension (components/AddExtension.tsx)
          } catch (e) { stop(`${(e as Error).message} Payment number: ${r.razorpay_payment_id}`); }
        },
      });
      box.on("payment.failed", e => setMessage(e.error?.description ?? "The payment didn't go through. You can try again."));
      track("pay", "opened");
      box.open();
    } catch (e) { stop((e as Error).message); }
  }
  return { busy, message, pay };
}
