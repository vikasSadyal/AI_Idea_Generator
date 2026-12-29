import { connection } from "next/server";
import Link from "next/link";
import { Bars, Columns, Facts, Actions } from "@/components/AdminParts";
import { requireAdmin } from "@/lib/admin";
import { rupees, type Payment } from "@/lib/desk";
import { readDesk } from "@/lib/deskfile";
import { dayOf } from "@/lib/eventlog";

const sum = (list: Payment[]) => list.reduce((n, p) => n + p.amount, 0);
function group(list: Payment[], of: (p: Payment) => string): [string, number][] {
  const totals = new Map<string, number>();
  for (const p of list) totals.set(of(p), (totals.get(of(p)) ?? 0) + p.amount);
  return [...totals].sort((a, b) => b[1] - a[1]);
}

export const instant = false; // always read fresh, so opening it can take a moment

export default async function Revenue() {
  await requireAdmin();
  await connection();
  const payments = (await readDesk()).payments.filter(p => !p.test), paid = payments.filter(p => p.status === "Paid"), waiting = payments.filter(p => p.status === "Waiting"), back = payments.filter(p => p.status === "Refunded");
  const today = dayOf(new Date()), [year, month] = today.split("-").map(Number);
  const months = Array.from({ length: 12 }, (_, n) => new Date(Date.UTC(year, month - 12 + n, 1)).toISOString().slice(0, 7));
  const during = (start: string) => sum(paid.filter(p => dayOf(p.paidAt).startsWith(start)));
  const count = (list: Payment[]) => `${list.length} ${list.length === 1 ? "payment" : "payments"}`;
  return (
    <>
      <Actions><Link href="/admin/payments" className="btn">Open payments</Link></Actions>
      <Facts facts={[["Today", rupees(during(today)), ""], ["This month", rupees(during(today.slice(0, 7))), ""], ["All time", rupees(sum(paid)), count(paid)], ["Waiting", rupees(sum(waiting)), count(waiting)]]} />
      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        <Columns title="Last 12 months" rows={months.map(m => [new Date(`${m}-15T12:00:00Z`).toLocaleDateString("en-IN", { month: "short", year: "numeric" }), during(m)])} show={rupees} />
        <Bars title="By plan" rows={group(paid, p => p.plan)} show={rupees} empty="No paid orders yet. Add a customer on the Users page when someone pays you." />
        <Bars title="By reason" rows={group(paid, p => p.what)} show={rupees} empty="No paid orders yet." />
        <Bars title="Refunded" rows={group(back, p => p.plan)} show={rupees} empty="No refunds." />
      </div>
    </>
  );
}
