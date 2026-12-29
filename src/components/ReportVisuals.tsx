// Small drawings for the report. Each one shows a number that was counted, never a made-up shape.

// One pill for each seller, as tall as the days its longest ad has run. Dark ones passed 60 days.
export function SellerPills({ sellers }: { sellers: { days: number }[] }) {
  const max = Math.max(60, ...sellers.map(s => s.days));
  return <span aria-hidden="true" className="flex h-16 items-end gap-1">{sellers.slice(0, 9).map((s, n) => <i key={n} className={`w-2.5 rounded-full ${s.days >= 60 ? "bg-cover" : "bg-paper"}`} style={{ height: `${Math.max(18, (s.days / max) * 100)}%` }} />)}</span>;
}
// 15 places. From 15 sellers on, we call it crowded.
export function CrowdDots({ sellers }: { sellers: number }) {
  return <span aria-hidden="true" className="grid grid-cols-5 gap-1.5">{Array.from({ length: 15 }, (_, n) => <i key={n} className={`size-3 rounded-full ${n < sellers ? "bg-cover" : "bg-tint"}`} />)}</span>;
}
// Searches a year ago and now.
export function YearBars({ change }: { change: number }) {
  const then = 100, now = Math.max(0, 100 + change), max = Math.max(then, now);
  return <span aria-hidden="true" className="flex h-16 items-end gap-1.5"><i className="w-6 rounded-lg bg-tint" style={{ height: `${Math.max(8, (then / max) * 100)}%` }} /><i className="w-6 rounded-lg bg-accent" style={{ height: `${Math.max(8, (now / max) * 100)}%` }} /></span>;
}
// Each price we read, on a line from the lowest to the highest.
export function PriceDots({ prices }: { prices: number[] }) {
  const low = Math.min(...prices), high = Math.max(...prices);
  return <span aria-hidden="true" className="relative mb-3 block h-3 w-24 rounded-full bg-tint">{prices.map((p, n) => <i key={n} className="absolute top-0 size-3 rounded-full bg-cover ring-2 ring-white" style={{ left: `${high > low ? ((p - low) / (high - low)) * 87 : 43}%` }} />)}</span>;
}
// The parts of the score as speedometers. The needle shows how much of each part was earned.
export function ScoreGauges({ parts }: { parts: { name: string; got: number; max: number; percent: number; shown: string; fix: string }[] }) {
  return (
    <ul className={`grid gap-3 sm:grid-cols-2 ${parts.length > 4 ? "xl:grid-cols-5" : "xl:grid-cols-4"}`}>{parts.map((p, n) => (
      <li key={p.name} className={`min-w-0 rounded-2xl p-4 leading-snug ${n ? "bg-wash" : "bg-butter"}`}>
        <Gauge score={p.percent} label={p.name} className="mx-auto w-full max-w-48" />
        <p className="mt-1 text-center text-3xl font-bold leading-none tabular-nums">{p.got} <span className="text-base font-medium">of {p.max}</span></p>
        <p className="mt-3 text-lg font-semibold leading-tight">{p.name}{n === 0 && <span className="font-normal"> (weakest)</span>}</p>
        <p className="mt-1">{p.shown}</p>{p.percent < 50 && <p className="mt-2"><strong className="font-semibold">What to do: </strong>{p.fix}</p>}
      </li>))}</ul>
  );
}
// A speedometer from 0 to 100: red, orange and green, and the needle shows the number. Green is always on the right, and always good.
export function Gauge({ score, dark = false, className = "", label = "" }: { score: number | null; dark?: boolean; className?: string; label?: string }) {
  const at = (n: number, far: number) => { const a = Math.PI * (1 - n / 100); return `${(100 + Math.cos(a) * far).toFixed(1)} ${(100 - Math.sin(a) * far).toFixed(1)}`; };
  const arc = (from: number, to: number) => `M${at(from, 82)}A82 82 0 0 1 ${at(to, 82)}`, n = Math.min(100, Math.max(0, score ?? 0));
  const zones = ["#e5383b", "#f08c2e", "#2fa84f"];
  return (
    <svg viewBox="0 0 200 116" className={className} role="img" aria-label={`${label && `${label}: `}${score == null ? "no number yet" : `${n} of 100`}`}>
      {[[0, 32], [35, 65], [68, 100]].map(([from, to], k) => <path key={from} d={arc(from, to)} fill="none" stroke={zones[k]} strokeWidth="20" strokeLinecap="butt" />)}
      {[0, 25, 50, 75, 100].map(x => <path key={x} d={`M${at(x, 66)}L${at(x, 61)}`} stroke={dark ? "var(--color-white)" : "var(--color-brand)"} strokeWidth="2" strokeLinecap="round" />)}
      {score != null && <path d={`M${at(n, 74)}L${at(n, 0)}`} stroke={dark ? "var(--color-white)" : "var(--color-ink)"} strokeWidth="5" strokeLinecap="round" />}
      <circle cx="100" cy="100" r="9" fill={dark ? "var(--color-white)" : "var(--color-ink)"} /><circle cx="100" cy="100" r="3.5" fill="var(--color-accent)" />
    </svg>
  );
}
// Names with a bar and a number. The longest bar is the biggest number; one can be marked.
export function BarList({ rows, label, full }: { rows: { name: string; n: number; shown: string; mark?: boolean }[]; label: string; full?: number }) {
  const top = full ?? Math.max(1, ...rows.map(r => r.n));
  return <ul aria-label={label} className="grid gap-2.5">{rows.map((r, k) => <li key={`${r.name}${k}`} className="leading-tight"><span className="flex justify-between gap-4"><span className={`min-w-0 [overflow-wrap:anywhere] ${r.mark ? "font-semibold" : ""}`}>{r.name}</span><strong className="shrink-0 font-semibold tabular-nums">{r.shown}</strong></span><span aria-hidden="true" className="mt-1 block h-3.5 overflow-hidden rounded-full bg-lilac"><i className={`block h-full rounded-full ${r.mark ? "bg-accent" : "bg-[linear-gradient(90deg,var(--bar-a),var(--bar-b))]"}`} style={{ width: r.n ? `${Math.max(2, (r.n / top) * 100)}%` : 0 }} /></span></li>)}</ul>;
}
