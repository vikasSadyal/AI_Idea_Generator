import { connection } from "next/server";
import Link from "next/link";
import { CARD, Do, Actions, Pill, Tabs, dateOf } from "@/components/AdminParts";
import { Pages } from "@/components/Pages";
import { requireAdmin } from "@/lib/admin";
import { rupees } from "@/lib/desk";
import { readDesk } from "@/lib/deskfile";
import { pageOf } from "@/lib/pageof";
import { keysReady, payMode, webhookReady } from "@/lib/razorpay";
import { place } from "@/lib/sitestore";

// Live or test, said at the top of the page.
async function Mode() {
  const live = payMode() === "live", where = await place(), on = where !== "none" && keysReady();
  const text = where === "none" ? "Nobody can pay yet, because payments can't be saved. Run supabase/migrations/20270101190000_store.sql in Supabase." : !keysReady() ? `Nobody can pay yet, because the Razorpay ${live ? "live" : "test"} keys aren't set.`
    : live ? "Customers pay real money." : "No real money moves. To sell for real, set PAYMENT_MODE_OVERRIDE to live in Vercel and deploy again.";
  return (
    <section aria-label="Payment mode" className={`${CARD} mb-3 flex flex-wrap items-center gap-x-4 gap-y-2`}>
      <span className={`rounded-full px-4 pb-1 pt-2 text-lg font-bold ${on && live ? "bg-accent" : "bg-cover text-white"}`}>{live ? "Live mode" : "Test mode"}{on ? "" : ", off"}</span>
      <p className="min-w-60 flex-1">{text}{on && !webhookReady() && " The webhook secret isn't set, so a payment is missed if the buyer closes the page too early."}</p>
    </section>
  );
}
const kindOf = (p: { number?: string; test?: boolean }) => (p.test ? "Test" : p.number ? "Live" : "By hand");

const SHOW = ["Waiting", "Paid", "Refunded", "Cancelled", "All"];

export const instant = false; // always read fresh, so opening it can take a moment

export default async function Payments({ searchParams }: { searchParams: Promise<{ show?: string; page?: string; rows?: string }> }) {
  await requireAdmin();
  await connection();
  const { payments } = await readDesk(), ask = await searchParams, asked = ask.show ?? "", show = SHOW.includes(asked) ? asked : "All";
  const found = payments.filter(p => show === "All" || p.status === show).reverse(), { page, size, skip } = pageOf(ask, found.length), rows = found.slice(skip, skip + size);
  return (
    <>
      <Actions><Link href="/admin/users?show=customers" className="btn btn-accent">Add a customer</Link></Actions>
      <Mode />
      <Tabs name="Status" links={SHOW.map(s => ({ text: `${s} (${s === "All" ? payments.length : payments.filter(p => p.status === s).length})`, href: `/admin/payments?show=${s}`, on: s === show }))} />
      <section className={`${CARD} mt-3`} aria-label="Payments">
        {rows.length ? <div className="relative overflow-x-auto"><table className="table"><thead><tr><th>Date</th><th>Customer</th><th>For</th><th className="num">Amount</th><th>Mode</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
          {rows.map(p => <tr key={p.id}><td className="whitespace-nowrap">{dateOf(p.at)}</td><td className="font-semibold">{p.name}</td><td>{p.plan}<br /><span className="text-soft">{p.what}{p.days ? `, ${p.days} days` : ""}</span>{p.number && <><br /><span className="[overflow-wrap:anywhere]">Razorpay {p.number}</span></>}</td><td className="num font-semibold">{rupees(p.amount)}</td><td><Pill>{kindOf(p)}</Pill></td><td className="whitespace-nowrap"><Pill>{p.status}</Pill>{p.status === "Paid" && <><br /><span className="text-soft">{dateOf(p.paidAt)}</span></>}</td>
            <td><div className="flex justify-end gap-2">{p.status === "Waiting" && <><Do what="paid" id={p.id} look="btn btn-accent whitespace-nowrap">Mark as paid</Do><Do what="cancel" id={p.id}>Cancel</Do></>}{p.status === "Paid" && <Do what="refund" id={p.id} ask={`Mark ${rupees(p.amount)} from ${p.name} as refunded? This doesn't send the money back. ${p.number ? "Do that in Razorpay first." : "You must do that yourself."}`}>Refund</Do>}</div></td></tr>)}
        </tbody></table></div> : <p className="text-soft">{payments.length ? "No payments with this status." : "No payments yet. Add a customer on the Users page and their first payment will show here."}</p>}
        <Pages total={found.length} page={page} size={size} />
      </section>
    </>
  );
}
