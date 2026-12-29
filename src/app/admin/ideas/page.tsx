import Link from "next/link";
import { connection } from "next/server";
import { CARD, Facts, Pill, timeOf } from "@/components/AdminParts";
import { NoAccounts, OpenAccount } from "@/components/NoAccounts";
import { Pages } from "@/components/Pages";
import { isId, listIdeas, readTotals } from "@/lib/accounts";
import { requireAdmin } from "@/lib/admin";
import { loadPage } from "@/lib/pageof";

export const instant = false; // always read fresh, so opening it can take a moment

export default async function Ideas({ searchParams }: { searchParams: Promise<{ find?: string; user?: string; page?: string; rows?: string }> }) {
  await requireAdmin();
  await connection();
  const ask = await searchParams, find = String(ask.find ?? "").trim().slice(0, 80), user = isId(String(ask.user ?? "")) ? String(ask.user) : null;
  const [list, totals] = await Promise.all([loadPage(ask, (skip, take) => listIdeas(find, user, skip, take)), readTotals()]);
  if ("problem" in list) return <NoAccounts problem={list.problem} title="The ideas can't be shown yet" />;
  const n = (x: number) => x.toLocaleString("en-IN");
  return (
    <>
      {!("problem" in totals) && <Facts facts={[["Ideas saved", n(totals.ideas), "in all accounts"], ["Changed this week", n(totals.week), ""], ["Accounts", n(totals.accounts), ""], ["Logged in this month", n(totals.month), "accounts"]]} />}
      <section className={`${CARD} mt-3`}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          {user && <p className="pt-1">Ideas of <strong className="font-semibold">{list.rows[0]?.email ?? "this account"}</strong>. <Link href="/admin/ideas" className="font-semibold underline">Show everyone</Link></p>}
          <form className="ml-auto flex min-w-0 flex-1 gap-3 md:max-w-md">{user && <input type="hidden" name="user" value={user} />}<input type="search" name="find" aria-label="Search ideas" placeholder="Search idea or email" defaultValue={find} className="field min-w-0 flex-1" /><button className="btn">Search</button></form>
        </div>
        {list.rows.length ? <div className="relative overflow-x-auto"><table className="table"><thead><tr><th>Idea</th><th>Score</th><th>Status</th><th>Account</th><th>Changed</th><th><span className="sr-only">Open</span></th></tr></thead><tbody>
          {list.rows.map(i => <tr key={`${i.user}${i.id}`}><td className="min-w-52 font-semibold">{i.title || "Untitled idea"}</td><td className="text-xl font-bold tabular-nums">{i.score ?? "–"}</td><td><Pill>{i.status || "New"}</Pill></td><td><Link href={`/admin/ideas?user=${i.user}`} className="underline">{i.email || "No email"}</Link></td><td className="whitespace-nowrap">{timeOf(i.at)}</td><td className="text-right"><OpenAccount id={i.user} name={i.email || "this person"} /></td></tr>)}
        </tbody></table></div> : <p>{find || user ? "No ideas match." : "No ideas saved online yet. They show here when people log in and check an idea."}</p>}
        <Pages total={list.total} page={list.page} size={list.size} />
      </section>
    </>
  );
}
