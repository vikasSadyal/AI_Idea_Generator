import type { Metadata } from "next";
import { connection } from "next/server";
import { cache, Suspense } from "react";
import { UsageAlert, UsagePill } from "@/components/Meters";
import { Shell } from "@/components/Shell";
import { readTotals } from "@/lib/accounts";
import { requireAdmin } from "@/lib/admin";
import { aiToday } from "@/lib/ai";
import { readDesk } from "@/lib/deskfile";
import { readErrors } from "@/lib/errorlog";
import { aiMeter, metersOf } from "@/lib/usage";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

async function Count({ of, what }: { of: () => Promise<number>; what: string }) {
  await connection();
  const n = await of();
  return n > 0 && <span className="rounded-full bg-accent px-2.5 pt-0.5 font-bold text-night md:ml-auto">{n}<span className="sr-only"> {what}</span></span>;
}
const unread = async () => (await readDesk()).tickets.filter(t => t.adminNew).length;
const broken = async () => (await readErrors()).filter(e => !e.fixed).length;

const usage = cache(async () => { const totals = await readTotals(), off = "problem" in totals; return { off, meters: [...(off ? [] : metersOf(totals)), aiMeter(aiToday())] }; });
async function Pill() { await connection(); return <UsagePill {...await usage()} />; }
async function Alert() { await connection(); return <UsageAlert meters={(await usage()).meters} />; }

// The menu too waits for the login check.
async function Gate({ children }: { children: React.ReactNode }) {
  await connection();
  await requireAdmin();
  return (
    <Shell area="admin" usage={<Suspense><Pill /></Suspense>} alert={<Suspense><Alert /></Suspense>}
      badges={{ "/admin/messages": <Suspense><Count of={unread} what="new" /></Suspense>, "/admin/health": <Suspense><Count of={broken} what="to fix" /></Suspense> }}>
      {children}
    </Shell>
  );
}
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Suspense><Gate>{children}</Gate></Suspense>;
}
