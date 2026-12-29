import Link from "next/link";
import { connection } from "next/server";
import { CARD, Do, Facts, Actions, Tabs, timeOf } from "@/components/AdminParts";
import { Pages } from "@/components/Pages";
import { Refresh } from "@/components/Refresh";
import { SendButton } from "@/components/SendButton";
import { Thread } from "@/components/Thread";
import { admin } from "@/lib/actions";
import { requireAdmin } from "@/lib/admin";
import { KINDS, MOST, type StoredTicket, type Ticket } from "@/lib/desk";
import { readDesk } from "@/lib/deskfile";
import { pageOf } from "@/lib/pageof";

const SHOW: Record<string, [string, (t: Ticket) => boolean]> = { open: ["Open", t => t.open], feature: ["Features", t => t.kind === "feature"], problem: ["Problems", t => t.kind === "problem"], rating: ["Ratings", t => t.kind === "rating"], question: ["Questions", t => t.kind === "question"], closed: ["Closed", t => !t.open] };
const newest = (t: StoredTicket) => t.notes.at(-1)?.at ?? t.at;

export const instant = false; // always read fresh, so opening it can take a moment

export default async function Messages({ searchParams }: { searchParams: Promise<{ show?: string; open?: string; page?: string; rows?: string }> }) {
  await requireAdmin();
  await connection();
  const { tickets } = await readDesk(), ask = await searchParams, show = Object.hasOwn(SHOW, ask.show ?? "") ? ask.show! : "open";
  const found = tickets.filter(SHOW[show][1]).sort((a, b) => Number(b.adminNew) - Number(a.adminNew) || newest(b).localeCompare(newest(a)));
  const { page, size, skip } = pageOf(ask, found.length), rows = found.slice(skip, skip + size);
  const one = tickets.find(t => t.id === ask.open), stars = tickets.filter(t => t.stars), average = stars.reduce((n, t) => n + t.stars, 0) / stars.length;
  return (
    <>
      <Actions><Refresh /></Actions>
      <Facts facts={[["Not read", String(tickets.filter(t => t.adminNew).length), ""], ["Open", String(tickets.filter(t => t.open).length), ""], ["Closed", String(tickets.filter(t => !t.open).length), ""], ["Rating", stars.length ? average.toFixed(1) : "None", stars.length ? `from ${stars.length} ${stars.length === 1 ? "rating" : "ratings"}` : "no ratings yet"]]} />
      <div className="mt-3"><Tabs name="Which messages" links={Object.entries(SHOW).map(([k, [text, test]]) => ({ text: `${text} (${tickets.filter(test).length})`, href: `/admin/messages?show=${k}`, on: k === show }))} /></div>
      <div className="mt-3 grid items-start gap-3 xl:grid-cols-[2fr_3fr]">
        <section className={`${CARD} ${one ? "max-xl:order-2" : ""}`} aria-label="List">
          {rows.length ? <ul className="grid gap-2">{rows.map(t => <li key={t.id}><Link href={`/admin/messages?show=${show}&page=${page}&rows=${size}&open=${t.id}`} aria-current={t.id === one?.id ? "true" : undefined} className={`flex items-center gap-3 rounded-xl px-4 pb-2 pt-3 leading-snug ${t.id === one?.id ? "bg-tint" : "hover:bg-tint/50"}`}><span className="min-w-0 flex-1"><strong className="block font-semibold">{KINDS[t.kind]}{t.stars > 0 && `, ${t.stars} of 5 stars`}</strong><span className="block truncate text-soft">{t.notes.at(-1)?.text ?? "No message"}</span><span className="text-base text-soft">{timeOf(newest(t))}</span></span>{t.adminNew && <span className="shrink-0 rounded-full bar-accent px-3 pb-0.5 pt-1.5 text-base font-semibold">New</span>}</Link></li>)}</ul> : <p className="text-soft">{tickets.length ? "No messages here." : "No messages yet. Users send them from Help and feedback in their dashboard."}</p>}
          <Pages total={found.length} page={page} size={size} />
        </section>
        {one ? (
          <section className={CARD} aria-label="Conversation" key={one.id}>
            <h2 className="text-2xl">{KINDS[one.kind]}</h2>
            <p className="mb-5 text-soft">{one.device}, {one.extension ? "has the Chrome extension" : "no Chrome extension"}. {one.open ? "Open" : "Closed"}.</p>
            <Thread ticket={one} me="admin" />
            {one.open && <form action={admin} className="mt-5 grid justify-items-start gap-3"><input type="hidden" name="do" value="reply" /><input type="hidden" name="id" value={one.id} /><label className="w-full font-medium">Your reply<textarea name="text" rows={4} required maxLength={MOST} className="field mt-1 block w-full" /></label><SendButton className="btn btn-accent">Send reply</SendButton></form>}
            <div className="mt-5 flex flex-wrap gap-3 border-t border-line pt-5">{one.adminNew && <Do what="read" id={one.id}>Mark as read</Do>}{one.open ? <Do what="close" id={one.id}>Close this message</Do> : <Do what="reopen" id={one.id}>Open it again</Do>}</div>
          </section>
        ) : <section className={`${CARD} max-xl:hidden`}><p className="text-soft">Choose a message to read it and reply.</p></section>}
      </div>
    </>
  );
}
