"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminSetup, COOKIE, DAYS, newSession, rightLogin } from "./admin";

// Wrong tries in 15 minutes: 8 for one visitor and 60 for everyone together.
const tries = new Map<string, { until: number; count: number }>();
function wrong(who: string, add: boolean) {
  const now = Date.now(), old = tries.get(who), t = old && old.until > now ? old : { until: now + 900_000, count: 0 };
  if (add) { t.count++; tries.set(who, t); }
  return t.count;
}
export async function adminLogin(_before: string, data: FormData): Promise<string> {
  if (adminSetup() !== "on") return "The admin login isn't set up yet.";
  const who = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tries.size > 5000) tries.clear();
  if (wrong(who, false) >= 8 || wrong("everyone", false) >= 60) return "Too many wrong tries. Wait 15 minutes and try again.";
  if (!rightLogin(String(data.get("email") ?? "").slice(0, 200), String(data.get("password") ?? "").slice(0, 200))) {
    wrong(who, true); wrong("everyone", true);
    return "That email or password isn't right.";
  }
  tries.delete(who);
  (await cookies()).set(COOKIE, newSession(), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DAYS * 86_400 });
  redirect("/admin");
}
export async function adminLogout() {
  (await cookies()).delete(COOKIE);
  redirect("/admin-login");
}
