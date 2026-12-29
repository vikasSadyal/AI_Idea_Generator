import { connection } from "next/server";
import { CARD, Actions } from "@/components/AdminParts";
import { Bar } from "@/components/Meters";
import { NoAccounts } from "@/components/NoAccounts";
import { Refresh } from "@/components/Refresh";
import { readTotals } from "@/lib/accounts";
import { requireAdmin } from "@/lib/admin";
import { aiToday } from "@/lib/ai";
import { aiMeter, metersOf, WARN, type Meter } from "@/lib/usage";

export const instant = false; // always read fresh, so opening it can take a moment

const HELP: Record<string, string> = {
  "Database size": "Ideas take most of it. When it is nearly full, delete old ideas or move to a paid Supabase plan.",
  "People who logged in this month": "It starts again at zero every month.",
  Files: "The site doesn't upload files to Supabase today.",
  "AI answers today": "This is the site's own daily limit, set with AI_DAY_LIMIT. It counts from the last restart. The free limit of your AI keys can be lower.",
};
const Row = ({ m }: { m: Meter }) => <li className="rounded-xl bg-cream p-4"><p className="mb-1.5 flex flex-wrap justify-between gap-x-4"><strong className="font-semibold">{m.name}</strong><span className="tabular-nums">{m.show} <strong className={m.percent >= WARN ? "text-[#c81e1e]" : ""}>({m.percent}%)</strong></span></p><Bar percent={m.percent} /><p className="mt-2">{HELP[m.name]}</p></li>;
const Out = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noopener" className="btn mt-4">{children}</a>;

export default async function Usage() {
  await requireAdmin();
  await connection();
  const totals = await readTotals();
  return (
    <>
      <Actions><Refresh /></Actions>
      <div className="grid items-start gap-3 xl:grid-cols-2">
        {"problem" in totals ? <div className="-mt-3"><NoAccounts problem={totals.problem} title="Supabase can't be measured yet" /></div> : <section className={CARD}><h2 className="text-xl">Supabase, free plan</h2><ul className="mt-3 grid gap-2">{metersOf(totals).map(m => <Row key={m.name} m={m} />)}</ul><p className="mt-3">Supabase also allows 5 GB of data sent out each month. Only their own page shows that number. A free project pauses after a week without visits.</p><Out href="https://supabase.com/dashboard/org/_/usage">Open usage at Supabase</Out></section>}
        <div className="grid gap-3">
          <section className={CARD}><h2 className="text-xl">AI</h2><ul className="mt-3"><Row m={aiMeter(aiToday())} /></ul></section>
          <section className={CARD}><h2 className="text-xl">Vercel</h2><p className="mt-1">Nothing to measure yet, because the site isn&apos;t online. The free plan allows 1 million function calls, 4 hours of processor time and 100 GB of data a month. It is for personal, non-commercial sites, so selling plans needs a paid one.</p><Out href="https://vercel.com/dashboard/usage">Open usage at Vercel</Out></section>
          <section className={CARD}><h2 className="text-xl">Neon</h2><p className="mt-1">This website doesn&apos;t use Neon. Its data is in Supabase. Your other projects show on Neon&apos;s own page.</p><Out href="https://console.neon.tech">Open Neon</Out></section>
        </div>
      </div>
    </>
  );
}
