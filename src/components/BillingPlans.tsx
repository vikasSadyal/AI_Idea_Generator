"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CONTACT_URL, PLANS } from "@/lib/content";
import { rupees } from "@/lib/desk";
import { accountsOn, useAccount } from "@/lib/login";
import { useBuy, usePlan } from "@/lib/plan";
import { viewing } from "@/lib/viewing";

const day = (at: string) => new Date(at.length === 10 ? `${at}T12:00:00+05:30` : at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "long", year: "numeric" });
export function BillingPlans() {
  const { login } = useAccount(), router = useRouter();
  const { data, failed } = usePlan(), { busy, message, pay } = useBuy();
  const admin = login !== null && Boolean(viewing()), mine = admin ? null : data?.plan, payments = admin ? [] : data?.payments ?? [], note = message || (failed && !data ? "Your plan couldn't be loaded. Reload the page to try again." : "");

  const facts = [["Your plan", mine?.name ?? "No plan yet", mine ? `Until ${day(mine.until)}` : data?.locked ? "A plan opens your full results" : "Every tool is open for now"], ["Renews by itself", "Never", "You pay only when you choose to"], ["Payments", String(payments.length), payments.length ? "Listed below" : "They show here after your first payment"]];
  return (
    <>
      <section aria-label="Your plan" className="mb-3 grid gap-3 sm:grid-cols-3">
        {facts.map(([name, big, note], n) => <div key={name} className={`rounded-2xl p-4 pb-3 lift-sm ${n ? "bg-paper" : "bg-sun"}`}><p className="pt-1 font-semibold">{name}</p><strong className="block text-4xl font-bold leading-tight max-xl:text-3xl">{big}</strong><span>{note}</span></div>)}
      </section>
      <p role="status" className={note ? "mb-3 rounded-xl bar-accent px-4 pb-2 pt-3 font-semibold text-night [overflow-wrap:anywhere]" : ""}>{note}</p>
      {data?.test && data.buy.length > 0 && <p className="mb-3 rounded-xl bg-cream px-4 pb-2 pt-3"><strong className="font-semibold">Test payments.</strong> No real money moves. Pay with a Razorpay test card.</p>}
      <section>
        <h2 className="text-xl">Plans</h2>
        <ul className="mt-3 grid gap-3 lg:grid-cols-3">{PLANS.map((p, n) => (
          <li key={p.name} className="flex flex-col rounded-2xl bg-paper p-5 lift-sm"><h3 className="text-xl">{p.name}</h3><p className="mt-2 text-5xl font-bold leading-none text-brand [font-stretch:78%]">{p.price}</p>{n < 2 && <p className="mt-1">for 30 days, paid once</p>}<p className="mt-3">{p.text}</p>
            <ul className="mb-5 mt-4 grid list-disc gap-1.5 pl-5">{p.points.map(x => <li key={x}>{x}</li>)}</ul>
            <div className="mt-auto flex flex-wrap items-center gap-3">
              {!admin && n === 2 && mine?.name === p.name ? <Link href={CONTACT_URL} className="btn btn-main">Tell us your idea</Link> : !admin && data?.buy.includes(p.name) && (login || !accountsOn ? <button className="btn btn-main" disabled={Boolean(busy)} onClick={() => void pay(p.name, n === 2 ? () => router.push(CONTACT_URL) : undefined)}>{busy === p.name ? "Opening Razorpay…" : mine?.name === p.name ? "Add 30 days" : `Pay ${p.price}`}</button> : login === false && <Link href="/login" className="btn btn-main">Log in to buy</Link>)}
              <Link href={`/pricing#${["check", "find", "build"][n]}`} className="btn">See this plan</Link>
            </div></li>))}</ul>
      </section>
      {payments.length > 0 && <section className="mt-3 rounded-2xl bg-paper p-5 lift-sm">
        <h2 className="text-xl">Your payments</h2>
        <div className="relative mt-2 overflow-x-auto"><table className="table"><thead><tr><th>Date</th><th>Plan</th><th className="num">Amount</th><th>Status</th><th>Payment number</th></tr></thead><tbody>{payments.map(p => <tr key={p.id}><td className="whitespace-nowrap">{day(p.at)}</td><td className="font-semibold">{p.plan}</td><td className="num">{rupees(p.amount)}</td><td>{p.test ? `${p.status} (test)` : p.status}</td><td>{p.number || "Paid directly to us"}</td></tr>)}</tbody></table></div>
        <p className="mt-3">Need your money back? Read the <Link href="/refund-policy" className="underline">refund policy</Link>.</p>
      </section>}
    </>
  );
}
