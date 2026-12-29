import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";

// The admin login. It is separate from user accounts: its own page, its own cookie, and the email and password
// come from ADMIN_EMAIL and ADMIN_PASSWORD in .env.local (or the host's settings).
export const COOKIE = "admin_session";
export const DAYS = 7;
const email = () => (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase(), password = () => process.env.ADMIN_PASSWORD ?? "";
// "short" also covers a missing email or password, so half a setup never leaves the pages open.
export const adminSetup = (): "off" | "short" | "on" => (!email() && !password() ? "off" : email().includes("@") && password().length >= 10 ? "on" : "short");

let made = { from: "", key: Buffer.alloc(0) };
function key() { // made from the login itself, so changing the password logs everyone out
  const from = `${email()}\n${password()}`;
  if (made.from !== from) made = { from, key: scryptSync(from, "idea-generator-admin", 32) };
  return made.key;
}
const sign = (text: string) => createHmac("sha256", key()).update(text).digest();
const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

export const rightLogin = (typedEmail: string, typedPassword: string) =>
  adminSetup() === "on" && same(sign(`login\n${typedEmail.trim().toLowerCase()}\n${typedPassword}`), sign(`login\n${email()}\n${password()}`));
export function newSession() {
  const until = String(Date.now() + DAYS * 86_400_000);
  return `${until}.${sign(`session\n${until}`).toString("hex")}`;
}
export async function isAdmin() {
  if (adminSetup() !== "on") return false;
  await connection(); // the clock is read below, so this must run when someone opens the page, not before
  const [until = "", mark = ""] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return Number(until) > Date.now() && same(Buffer.from(mark, "hex"), sign(`session\n${until}`));
}
// Call and await it first in every admin page and admin action, not only the layout: a layout alone doesn't stop a page's data being sent.
export async function requireAdmin() {
  if (adminSetup() === "off") {
    if (process.env.NODE_ENV === "production") notFound(); // no login set up: closed on a live site, open on your own computer
    return;
  }
  if (!(await isAdmin())) redirect("/admin-login");
}
