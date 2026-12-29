import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { SUN } from "@/components/Tiles";
import { CALCULATORS } from "@/lib/calculators";
import { TEMPLATES } from "@/lib/library";

export const metadata: Metadata = { title: "Startup tools" };

export default function Tools() {
  return (
    <>
      <div className="grid items-start gap-3 lg:grid-cols-[2fr_1fr]">
        <section className="rounded-2xl bg-paper p-4 lift-sm">
          <h2 className="flex items-center gap-2 px-1 text-xl"><Icon name="calculator" className="mb-1 size-5 text-brand" />{CALCULATORS.length} calculators</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">{CALCULATORS.map((x, n) => <Row key={x.slug} href={`/calculators/${x.slug}`} first={!n} {...x} />)}</ul>
        </section>
        <section className="rounded-2xl bg-paper p-4 lift-sm">
          <h2 className="flex items-center gap-2 px-1 text-xl"><Icon name="file" className="mb-1 size-5 text-brand" />{TEMPLATES.length} templates</h2>
          <ul className="mt-3 grid gap-2">{TEMPLATES.map(x => <Row key={x.slug} href={`/templates/${x.slug}`} {...x} />)}</ul>
        </section>
      </div>
    </>
  );
}

const Row = ({ href, name, summary, icon, first }: { href: string; name: string; summary: string; icon: string; first?: boolean }) => (
  <li><Link href={href} className={`group flex h-full min-h-20 items-center gap-3 rounded-xl px-3 py-2.5 ${first ? SUN : "tile hover:bg-accent/45"}`}>
    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-paper text-brand"><Icon name={icon} /></span>
    <span className="min-w-0 flex-1 leading-snug"><strong className="block pt-1 font-semibold">{name}{first && <span className="font-normal">, start here</span>}</strong><span className={first ? "" : "text-soft"}>{summary}</span></span>
    <Icon name="open" className="size-4 text-soft transition-transform group-hover:rotate-45 motion-reduce:transition-none" />
  </Link></li>
);
