"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { pageOf, ROWS } from "@/lib/pageof";

// The line under a list: which rows show, how many at a time, and the buttons to move.
export function PageBar({ total, page, size, go }: { total: number; page: number; size: number; go: (page: number, size: number) => void }) {
  if (total <= ROWS[0]) return null;
  const last = Math.max(1, Math.ceil(total / size)), n = (x: number) => x.toLocaleString("en-IN");
  return (
    <nav aria-label="Pages of this list" className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <label className="flex items-center gap-2"><span className="pt-1">Rows</span><select className="field" value={size} onChange={e => go(1, Number(e.target.value))}>{ROWS.map(r => <option key={r}>{r}</option>)}</select></label>
      <p className="pt-1 tabular-nums" aria-live="polite">{n((page - 1) * size + 1)} to {n(Math.min(total, page * size))} of {n(total)}</p>
      <div className="flex gap-2"><button className="btn" disabled={page <= 1} onClick={() => go(page - 1, size)}>Back</button><button className="btn" disabled={page >= last} onClick={() => go(page + 1, size)}>Next</button></div>
    </nav>
  );
}
// For lists made on the server: the page and the number of rows are in the address.
export function Pages({ total, page, size }: { total: number; page: number; size: number }) {
  const router = useRouter(), path = usePathname(), ask = useSearchParams();
  return <PageBar total={total} page={page} size={size} go={(to, rows) => { const next = new URLSearchParams(ask); next.set("page", String(to)); next.set("rows", String(rows)); router.push(`${path}?${next}`, { scroll: false }); }} />;
}
// For lists that are already in the browser.
export function usePages<T>(list: T[]) {
  const [ask, setAsk] = useState({ page: 1, rows: ROWS[0] });
  const { page, size, skip } = pageOf({ page: String(ask.page), rows: String(ask.rows) }, list.length);
  return { rows: list.slice(skip, skip + size), bar: <PageBar total={list.length} page={page} size={size} go={(p, r) => setAsk({ page: p, rows: r })} /> };
}
