import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Razorpay one-time payments. PAYMENT_MODE_OVERRIDE=live uses the live keys. Anything else means test, where no real money moves.
export const payMode = () => (process.env.PAYMENT_MODE_OVERRIDE === "live" ? "live" : "test");
const key = (name: "KEY_ID" | "KEY_SECRET" | "WEBHOOK_SECRET") => process.env[`RZP_${name}_${payMode().toUpperCase()}`] ?? "";
export const keyId = () => key("KEY_ID");
export const webhookReady = () => Boolean(key("WEBHOOK_SECRET"));
// Payments are saved in the data folder. Vercel deletes files there, so nothing is sold until they have a lasting place.
export const keepsFiles = () => !process.env.VERCEL || Boolean(process.env.DATA_FOLDER);
export const payReady = () => Boolean(keyId() && key("KEY_SECRET") && keepsFiles());

async function api<T>(path: string, body?: object): Promise<T> {
  const answer = await fetch((process.env.RZP_API || "https://api.razorpay.com/v1") + path, {
    method: body ? "POST" : "GET", cache: "no-store", signal: AbortSignal.timeout(15_000),
    headers: { Authorization: `Basic ${Buffer.from(`${keyId()}:${key("KEY_SECRET")}`).toString("base64")}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = await answer.json().catch(() => null) as (T & { error?: { description?: string } }) | null;
  if (!answer.ok || !data) throw new Error(`Razorpay ${answer.status}: ${data?.error?.description ?? "no answer"}`);
  return data;
}
export type Order = { id: string; amount: number; currency: string; notes: Record<string, string> | [] };
export type Paid = { id: string; order_id: string | null; amount: number; currency: string; status: string };
// Razorpay counts in paise.
export const makeOrder = (rupees: number, notes: Record<string, string>) => api<Order>("/orders", { amount: rupees * 100, currency: "INR", receipt: crypto.randomUUID().slice(0, 13), notes });
export const readOrder = (id: string) => api<Order>(`/orders/${encodeURIComponent(id)}`);
export const readPayment = (id: string) => api<Paid>(`/payments/${encodeURIComponent(id)}`);
export const capture = (p: Paid) => api<Paid>(`/payments/${encodeURIComponent(p.id)}/capture`, { amount: p.amount, currency: p.currency });

function signed(secret: string, text: string, signature: string) {
  if (!secret) return false;
  const a = Buffer.from(createHmac("sha256", secret).update(text).digest("hex")), b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
export const checkoutSigned = (order: string, payment: string, signature: string) => signed(key("KEY_SECRET"), `${order}|${payment}`, signature);
export const webhookSigned = (body: string, signature: string) => signed(key("WEBHOOK_SECRET"), body, signature);
