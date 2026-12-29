import Link from "next/link";
import { Fragment } from "react";
import { connection } from "next/server";
import { CARD, Do, Facts, Pill, Tabs, dateOf, timeOf } from "@/components/AdminParts";
import { NoAccounts, OpenAccount } from "@/components/NoAccounts";
import { Pages } from "@/components/Pages";
import { SendButton } from "@/components/SendButton";
import { listAccounts, listIdeas } from "@/lib/accounts";
import { admin } from "@/lib/actions";
import { requireAdmin } from "@/lib/admin";
import { PLANS } from "@/lib/content";
import { rupees, type Customer } from "@/lib/desk";
import { readDesk } from "@/lib/deskfile";
import { dayOf } from "@/lib/eventlog";
import { loadPage, pageOf } from "@/lib/pageof";

const Plans = ({ now }: { now?: string }) => <select name="plan" className="field mt-1 block w-full" defaultValue={now}>{PLANS.map(p => <option key={p.name} value={p.name}>{p.name}, {p.price}</option>)}</select>;

export const instant = false; // always read fresh, so opening it can take a moment

type Ask = { show?: string; open?: string; find?: string; page?: string; rows?: string };
const link = (ask: Ask, change: Ask) => `/admin/users?${new URLSearchParams(Object.entries({ ...ask, ...change }).filter((x): x is [string, string] => typeof x[1] === "string" && x[1] !== ""))}`;
// The name is a link that covers the whole row: one click opens the details under it, the next one closes them.
const Name = ({ href, open, children }: { href: string; open: boolean; children: React.ReactNode }) => <Link href={href} scroll={false} prefetch={false} aria-expanded={open} className="font-semibold after:absolute after:inset-0">{children}</Link>;
const row = (open: boolean) => `relative cursor-pointer ${open ? "bg-tint/50" : "hover:bg-tint/30"}`;

export default async function Users({ searchParams }: { searchParams: Promise<Ask> }) {
  await requireAdmin();
  await connection();
  const ask = await searchParams, customers = ask.show === "customers";
  return (
    <>
      <div className="mb-3"><Tabs name="Which people" links={[{ text: "Login accounts", href: "/admin/users", on: !customers }, { text: "Customers", href: "/admin/users?show=customers", on: customers }]} /></div>
      {customers ? <Customers ask={ask} /> : <Accounts ask={ask} />}
    </>
  );
}

// Everyone who made an account on the site. They are kept in Supabase.
async function Accounts({ ask }: { ask: Ask }) {
  const find = (ask.find ?? "").trim().slice(0, 80);
  const [list, { opened }] = await Promise.all([loadPage(ask, (skip, take) => listAccounts(find, skip, take)), readDesk()]);
  if ("problem" in list) return <NoAccounts problem={list.problem} title="The login accounts can't be shown yet" />;
  const one = list.rows.find(a => a.id === ask.open), ideas = one ? await listIdeas("", one.id, 0, 10) : null;
  return (
    <>
      <section className={CARD}>
        <div className="mb-4 flex flex-wrap items-center gap-3"><h2 className="pt-1 text-xl">{list.total.toLocaleString("en-IN")} {list.total === 1 ? "account" : "accounts"}</h2><form className="ml-auto flex min-w-0 flex-1 gap-3 md:max-w-md"><input type="search" name="find" aria-label="Search accounts" placeholder="Search email or name" defaultValue={find} className="field min-w-0 flex-1" /><button className="btn">Search</button></form></div>
        {list.rows.length ? <div className="relative overflow-x-auto"><table className="table"><thead><tr><th>Account</th><th>Ideas</th><th>Joined</th><th>Last login</th><th><span className="sr-only">Open</span></th></tr></thead><tbody>
          {list.rows.map(a => <Fragment key={a.id}>
            <tr className={row(a === one)}><td><Name href={link(ask, { open: a === one ? "" : a.id })} open={a === one}>{a.name || a.email || "No name"}</Name>{a.name && <span className="block">{a.email}</span>}</td><td className="tabular-nums">{a.ideas}</td><td className="whitespace-nowrap">{dateOf(a.since)}</td><td className="whitespace-nowrap">{a.last ? timeOf(a.last) : "Never"}</td><td className="text-right"><OpenAccount id={a.id} name={a.email || a.name || "this person"} /></td></tr>
            {a === one && ideas && <tr><td colSpan={5}><div className="rounded-xl bg-cream p-4">
              {"problem" in ideas ? <p>Their ideas couldn&apos;t be read. Reload the page.</p> : ideas.rows.length ? <><h3 className="text-lg">Their newest ideas</h3><ul className="mt-2 grid gap-1.5">{ideas.rows.map(i => <li key={i.id} className="flex flex-wrap justify-between gap-x-4"><span className="font-semibold">{i.title || "Untitled idea"}</span><span>{i.score === null ? "No score" : `Score ${i.score}`}, {timeOf(i.at)}</span></li>)}</ul>{ideas.total > ideas.rows.length && <p className="mt-3"><Link href={`/admin/ideas?user=${a.id}`} className="font-semibold underline">See all {ideas.total}</Link></p>}</> : <p>No saved ideas yet.</p>}
            </div></td></tr>}
          </Fragment>)}
        </tbody></table></div> : <p>{find ? "No accounts match." : "Nobody has made an account yet."}</p>}
        <Pages total={list.total} page={list.page} size={list.size} />
      </section>
      <section className={`${CARD} mt-3`}>
        <h2 className="text-xl">Accounts you opened</h2>
        <p className="mt-1">Opening an account shows you that person&apos;s dashboard, to help with a problem. You can&apos;t change their work there.</p>
        {opened.length > 0 && <ul className="mt-3 grid gap-1.5">{opened.slice(0, 10).map(o => <li key={o.at} className="flex flex-wrap justify-between gap-x-4"><span className="font-semibold">{o.who}</span><span>{timeOf(o.at)}</span></li>)}</ul>}
      </section>
    </>
  );
}

// People who bought a plan. You add them by hand until online payment is connected.
async function Customers({ ask }: { ask: Ask }) {
  const { customers, payments } = await readDesk(), today = dayOf(new Date()), find = (ask.find ?? "").trim().slice(0, 80);
  const soon = dayOf(new Date(new Date().getTime() + 7 * 86_400_000));
  const stateOf = (c: Customer) => (!c.active ? "Paused" : !c.until ? "Waiting for payment" : c.until < today ? "Ended" : "Active");
  const left = (c: Customer) => Math.round((Date.parse(c.until) - Date.parse(today)) / 86_400_000);
  const live = customers.filter(c => stateOf(c) === "Active"), found = customers.filter(c => `${c.name} ${c.contact}`.toLowerCase().includes(find.toLowerCase())).reverse();
  const { page, size, skip } = pageOf(ask, found.length), rows = found.slice(skip, skip + size);
  const details = (one: Customer) => (
    <div className="p-1" key={`${one.id}-${one.plan}-${one.until}`}>
          <p className="text-lg"><strong>{stateOf(one)}.</strong> {one.plan}{one.until && `, until ${dateOf(one.until)}`}. Paid {rupees(payments.filter(p => p.customer === one.id && p.status === "Paid").reduce((n, p) => n + p.amount, 0))} in total.</p>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <form action={admin} className="flex flex-col gap-3 rounded-xl bg-cream p-4"><input type="hidden" name="do" value="extend" /><input type="hidden" name="id" value={one.id} /><h3 className="text-xl">Extend for free</h3><label className="font-medium">Days to add<input type="number" name="days" min={1} max={3650} defaultValue={30} required className="field mt-1 block w-full" /></label><div className="mt-auto"><SendButton>Extend</SendButton></div></form>
            <form action={admin} className="flex flex-col gap-3 rounded-xl bg-cream p-4"><input type="hidden" name="do" value="renew" /><input type="hidden" name="id" value={one.id} /><h3 className="text-xl">Renew</h3><p>Adds a waiting payment for the plan&apos;s price. When you mark it as paid, they get 30 more days.</p><div className="mt-auto"><SendButton className="btn btn-accent">Renew</SendButton></div></form>
            <form action={admin} className="flex flex-col gap-3 rounded-xl bg-cream p-4"><input type="hidden" name="do" value="plan" /><input type="hidden" name="id" value={one.id} /><h3 className="text-xl">Change plan</h3><label className="font-medium">New plan<Plans now={one.plan} /></label><label className="font-medium">Amount to collect (₹)<input type="number" name="amount" min={0} defaultValue={0} className="field mt-1 block w-full" /></label><div className="mt-auto"><SendButton>Change plan</SendButton></div></form>
          </div>
          <div className="mt-5 flex flex-wrap gap-3"><Do what="pause" id={one.id}>{one.active ? "Pause this customer" : "Restore this customer"}</Do><Do what="delete" id={one.id} ask={`Delete ${one.name}? Their payments stay in your records.`} look="btn text-brand">Delete</Do></div>
    </div>
  );
  return (
    <>
      <Facts facts={[["Customers", String(customers.length), ""], ["Active", String(live.length), ""], ["Ending in 7 days", String(live.filter(c => c.until <= soon).length), "ask them to renew"], ["Ended", String(customers.filter(c => stateOf(c) === "Ended").length), ""]]} />
      <div className="mt-3 grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_330px]">
        <section className={CARD}>
          <form className="flex flex-wrap gap-3"><input type="hidden" name="show" value="customers" /><input type="search" name="find" aria-label="Search customers" placeholder="Search name or contact" defaultValue={find} className="field min-w-0 flex-1" /><button className="btn">Search</button></form>
          {rows.length ? <div className="mt-4 relative overflow-x-auto"><table className="table"><thead><tr><th>Customer</th><th>Plan</th><th>Until</th><th>Status</th></tr></thead><tbody>
            {rows.map(c => { const on = c.id === ask.open; return <Fragment key={c.id}><tr className={row(on)}><td><Name href={link(ask, { open: on ? "" : c.id })} open={on}>{c.name}</Name>{c.contact && <span className="block">{c.contact}</span>}</td><td>{c.plan}</td><td className="whitespace-nowrap">{c.until ? dateOf(c.until) : "Not started"}{stateOf(c) === "Active" && <><span className="block text-soft">{left(c)} {left(c) === 1 ? "day" : "days"} left</span><span className="mt-1 block h-2 w-28 overflow-hidden rounded-full bg-tint/60" aria-hidden="true"><span className="block h-full rounded-full bg-cover" style={{ width: `${Math.min(100, (left(c) / 30) * 100)}%` }} /></span></>}</td><td><Pill>{stateOf(c)}</Pill></td></tr>{on && <tr><td colSpan={4}>{details(c)}</td></tr>}</Fragment>; })}
          </tbody></table></div> : <p className="mt-4">{customers.length ? "No customers match." : "No customers yet."}</p>}
          <Pages total={found.length} page={page} size={size} />
        </section>
        <form action={admin} className={`${CARD} grid gap-4`}>
          <input type="hidden" name="do" value="add" /><h2 className="text-2xl">Add a customer</h2>
          <label className="font-medium">Name<input name="name" required maxLength={80} autoComplete="off" className="field mt-1 block w-full" /></label>
          <label className="font-medium">Phone or email<input name="contact" maxLength={120} autoComplete="off" className="field mt-1 block w-full" /></label>
          <label className="font-medium">Plan<Plans /></label>
          <label className="tick"><input type="checkbox" name="paid" /><span>They have paid</span></label>
          <SendButton className="btn btn-accent">Add customer</SendButton>
          <p className="text-base text-soft">A paid plan starts today and lasts 30 days.</p>
        </form>
      </div>
    </>
  );
}
