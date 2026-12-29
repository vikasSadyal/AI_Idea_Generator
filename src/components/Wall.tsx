"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Idea } from "@/lib/engine";
import { Heart } from "./Heart";
import { Icon } from "./Icon";
import { IdeaPoster } from "./IdeaPoster";

const TALL = [34, 29, 36, 32, 30, 35, 31]; // different heights, like a wall of pictures. A tile covers this many thin rows of the grid
export const TAB = "flex shrink-0 items-center gap-2 rounded-[10px] px-3 pb-1.5 pt-2.5 font-medium leading-tight";
const LIBRARY = [["/app/history", "History", "history"], ["/app/projects", "Projects", "folder"], ["/app/favorites", "Favorites", "heart"]];

export type Tile = { key: string; title: string; line: string; score: number | null; act: string; click: () => void; idea?: Idea; extra?: ReactNode };

// Ideas as a wall of pictures. Pointing at one shows its button. "idea" adds the heart, "extra" sits next to it.
export function Wall({ tiles, busy = "" }: { tiles: Tile[]; busy?: string }) {
  return (
    <div className="grid grid-flow-dense auto-rows-[6.6px] grid-cols-2 gap-x-3 md:auto-rows-[10px] md:gap-x-4 lg:grid-cols-3 xl:grid-cols-4">
      {tiles.map((t, n) => (
        <div key={t.key} style={{ gridRow: `span ${TALL[n % TALL.length]}` }} className="group relative mb-3 md:mb-4">
          <button onClick={t.click} disabled={Boolean(busy)} aria-label={`${t.act}: ${t.title}. ${t.line}${t.score == null ? "" : `, score ${t.score} of 100`}`} className="absolute inset-0 size-full overflow-hidden rounded-[20px] bg-white text-left text-ink after:absolute after:inset-0 after:rounded-[20px] after:shadow-[inset_0_0_0_1px_var(--color-line)]">
            <IdeaPoster name={t.title} />
            {t.score != null && <span className="absolute right-3 top-3 rounded-full bg-white/85 px-3 pb-0.5 pt-1.5 font-bold leading-tight tabular-nums text-black">{t.score}</span>}
            <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,rgb(255_255_255/.8)_35%,rgb(255_255_255/.94))] px-4 pb-3.5 pt-8 md:pt-14">
              <strong className="line-clamp-2 text-lg font-semibold leading-tight [overflow-wrap:anywhere]">{t.title}</strong>
              <span className="mt-1 block leading-tight max-sm:hidden">{t.line}</span>
              <span className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-200 group-focus-within:grid-rows-[1fr] group-hover:grid-rows-[1fr] motion-reduce:transition-none"><span className="overflow-hidden"><span className="mt-3 block rounded-full bg-black px-4 pb-1.5 pt-2.5 text-center font-semibold leading-tight text-white">{busy && busy.toLowerCase() === t.title.toLowerCase() ? "Opening…" : t.act}</span></span></span>
            </span>
          </button>
          {t.idea && <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5"><Heart idea={t.idea} className="size-9! bg-white/85 hover:bg-white" />{t.extra && <span className="max-sm:hidden">{t.extra}</span>}</div>}
        </div>
      ))}
    </div>
  );
}

// The tabs over your own ideas: History, Projects and Favorites. What stands on the right is given by the page.
export function LibraryBar({ children }: { children?: ReactNode }) {
  const path = usePathname();
  return (
    <div className="mg-tabs z-20 mb-4 flex flex-wrap items-center gap-2 rounded-2xl p-1.5 md:sticky md:top-2.5">
      <nav aria-label="Your ideas" className="flex max-w-full gap-1">{LIBRARY.map(([href, name, icon]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`${TAB} ${path === href ? "bg-black/8" : "hover:bg-black/4"}`}><Icon name={icon} className="mb-1 size-4.5 max-sm:hidden" />{name}</Link>)}</nav>
      {children && <div className="flex flex-1 flex-wrap items-center justify-end gap-2">{children}</div>}
    </div>
  );
}
export const FindBox = ({ value, change, label }: { value: string; change: (text: string) => void; label: string }) => (
  <label className="flex items-center gap-2 rounded-[10px] bg-white/70 pl-3 shadow-[0_0_0_1px_var(--color-line)] focus-within:outline-3 focus-within:outline-accent max-sm:w-full"><Icon name="search" className="size-4.5" /><input value={value} onChange={e => change(e.target.value)} aria-label={label} placeholder="Search" className="w-full min-w-0 bg-transparent pb-1 pr-3 pt-2 outline-none sm:w-32" /></label>
);
