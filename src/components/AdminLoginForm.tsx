"use client";

import { useActionState } from "react";
import { adminLogin } from "@/lib/adminlogin";

export function AdminLoginForm() {
  const [error, act, busy] = useActionState(adminLogin, "");
  return (
    <form action={act} className="mt-5 grid gap-4">
      <label className="font-medium">Email<input name="email" type="email" required autoComplete="username" className="field mt-1 block w-full" /></label>
      <label className="font-medium">Password<input name="password" type="password" required autoComplete="current-password" className="field mt-1 block w-full" /></label>
      <p role="alert" className="min-h-6 font-medium text-brand">{error}</p>
      <button className="btn btn-main btn-lg" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
    </form>
  );
}
