import type { NextRequest } from "next/server";
import { redirect } from "next/navigation";
import { accountsOn, serverSupabase } from "@/lib/account";

// Google brings people back here with a code. The links in our emails (supabase/email-templates) bring a token, which also works on another device.
const EMAILS = ["email", "invite", "recovery", "email_change"] as const;
const PLACES = ["/app", "/app/ideas", "/app/idea-validator", "/new-password"]; // only our own pages, so a link can't send anyone elsewhere
export async function GET(request: NextRequest) {
  const { searchParams: q } = request.nextUrl, code = q.get("code"), token = q.get("token_hash"), type = EMAILS.find(t => t === q.get("type")), next = PLACES.find(p => p === q.get("next")) ?? "/app";
  let ok = false;
  if (code && accountsOn) try { ok = !(await (await serverSupabase()).auth.exchangeCodeForSession(code)).error; } catch { /* shown on the login page */ }
  if (token && type && accountsOn) try { ok = !(await (await serverSupabase()).auth.verifyOtp({ token_hash: token, type })).error; } catch { /* shown on the login page */ }
  redirect(ok ? next : q.get("from") === "google" ? "/login?problem=google" : next === "/new-password" ? "/forgot-password?problem=link" : "/login?problem=link");
}
