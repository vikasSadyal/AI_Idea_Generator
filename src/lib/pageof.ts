// Lists show 10 rows at a time. The person can choose more, up to 100.
export const ROWS = [10, 20, 50, 100];
export function pageOf(ask: { page?: string; rows?: string }, total = Infinity) {
  const size = ROWS.includes(Number(ask.rows)) ? Number(ask.rows) : ROWS[0], last = Math.max(1, Math.ceil(total / size));
  const page = Math.min(last, 10_000, Math.max(1, Math.floor(Number(ask.page)) || 1));
  return { page, size, skip: (page - 1) * size };
}
// For lists that Supabase cuts into pages. When the asked page is past the end, it loads the last one.
export async function loadPage<T extends { total: number }, P>(ask: { page?: string; rows?: string }, load: (skip: number, take: number) => Promise<T | { problem: P }>): Promise<(T & { page: number; size: number }) | { problem: P }> {
  let now = pageOf(ask), got = await load(now.skip, now.size);
  if ("problem" in got) return got;
  const real = pageOf(ask, got.total);
  if (real.page !== now.page) { now = real; got = await load(now.skip, now.size); if ("problem" in got) return got; }
  return { ...got, page: now.page, size: now.size };
}
