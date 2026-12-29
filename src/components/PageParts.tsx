import { Duo } from "@/components/Duo";
import Link from "next/link";
import { Icon } from "./Icon";

// Building blocks of the public pages. The boxes always fill their rows, so no page is left with a hole.
export type CardItem = readonly [icon: string, title: string, text: string, href?: string];

const columns = (n: number) =>
  n % 4 === 0 ? "grid gap-5 sm:grid-cols-2 xl:grid-cols-4" : n % 3 === 0 ? "grid gap-5 md:grid-cols-3" : n === 2 ? "grid gap-5 md:grid-cols-2" : "flex flex-wrap gap-5 *:grow *:basis-72";

export function Section({ id, title, text, children }: { id?: string; title: string; text?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-14 scroll-mt-36">
      <div className="mb-7 grid gap-x-14 gap-y-3 lg:grid-cols-[1.25fr_1fr] lg:items-end"><h2 className="text-4xl [font-stretch:80%] md:text-5xl"><Duo>{title}</Duo></h2>{text && <p className="text-lg text-soft">{text}</p>}</div>
      {children}
    </section>
  );
}

export function Cards({ items }: { items: readonly CardItem[] }) {
  return (
    <ul className={columns(items.length)}>
      {items.map(([icon, title, text, href]) => {
        const inside = <><span className="grid size-12 place-items-center rounded-lg gloss text-accent"><Icon name={icon} className="size-6" /></span><h3 className="mt-4 text-2xl font-bold leading-tight [font-stretch:88%]">{title}</h3><p className="mt-2 text-lg text-soft">{text}</p></>;
        return <li key={title}>{href ? <Link href={href} className="raised raised-link block h-full rounded-xl p-6">{inside}</Link> : <div className="raised h-full rounded-xl p-6">{inside}</div>}</li>;
      })}
    </ul>
  );
}

// Steps in order, with their numbers.
export function StepCards({ items }: { items: readonly (readonly [string, string])[] }) {
  return <ol className={columns(items.length)}>{items.map(([title, text], n) => <li key={title} className="raised rounded-xl p-6"><span className="text-5xl font-bold leading-none text-brand [font-stretch:76%]">{n + 1}</span><h3 className="mt-3 text-2xl font-bold leading-tight [font-stretch:88%]">{title}</h3><p className="mt-2 text-lg text-soft">{text}</p></li>)}</ol>;
}

// Texts of different lengths. They run in columns, so a short one leaves no gap under it.
export function TextCards({ items }: { items: readonly (readonly [string, string])[] }) {
  return <div className={`gap-5 md:columns-2 ${items.length > 4 ? "2xl:columns-3" : ""}`}>{items.map(([title, text]) => <section key={title} className="raised mb-8 break-inside-avoid rounded-xl p-6"><h2 className="text-2xl">{title}</h2><p className="mt-2 text-lg [overflow-wrap:anywhere]">{text}</p></section>)}</div>;
}

// A yellow box with things to do.
export function TodoBox({ title, items, children }: { title: string; items: readonly string[]; children?: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col rounded-xl bg-sun p-6 lift md:p-7">
      <h2 className="text-3xl">{title}</h2>
      <ul className="mt-4 grid gap-3 text-lg">{items.map(x => <li key={x} className="flex gap-3"><span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-cover text-white"><Icon name="tick" className="size-3.5" /></span>{x}</li>)}</ul>
      {children && <div className="mt-auto pt-6">{children}</div>}
    </div>
  );
}

// Two things side by side in one row, the same height.
export const Pair = ({ children, wide }: { children: React.ReactNode; wide?: boolean }) => <div className={`grid gap-5 ${wide ? "lg:grid-cols-[1.7fr_1fr]" : "lg:grid-cols-2"}`}>{children}</div>;
export const Box = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <div className={`raised rounded-xl p-6 md:p-7 ${className}`}>{children}</div>;
