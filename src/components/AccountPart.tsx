"use client";

import Link from "next/link";
import { accountsOn, useAccount } from "@/lib/login";
import { logOut } from "@/lib/store";
import { viewing } from "@/lib/viewing";

export function AccountPart({ className = "" }: { className?: string }) {
  const { login, email } = useAccount();
  if (!accountsOn) return null;
  return (
    <section className={className}>
      <h2 className="text-2xl">Account</h2>
      <p className="text-soft [overflow-wrap:anywhere]">{login ? email ? `You're logged in as ${email}.` : "You're logged in." : "Make a free account to keep your ideas and to buy a plan."}</p>
      <div className="flex flex-wrap gap-3">{login ? <>{!viewing() && <Link href="/new-password" className="btn">Change password</Link>}<button className="btn" onClick={() => void logOut()}>Log out</button></> : <><Link href="/login" className="btn btn-main">Log in</Link><Link href="/signup" className="btn">Create an account</Link></>}</div>
    </section>
  );
}
