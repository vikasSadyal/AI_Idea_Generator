type Props = { sellers: { name: string; days: number }[] };

// One row per seller: how many days they have kept their longest ad running. The dotted line marks 60 days.
export function LifeChart({ sellers }: Props) {
  const max = Math.max(120, Math.min(730, Math.max(0, ...sellers.map(s => s.days))));
  const width = (days: number) => Math.min(100, (days / max) * 100);
  return (
    <ul className="grid gap-3" aria-label="Days each seller's ad has been running">
      {sellers.map((s, n) => (
        <li key={`${s.name}-${n}`} title={`${s.name}: ${s.days} days`} className="group grid grid-cols-[84px_1fr_auto] items-center gap-3 text-base leading-tight sm:grid-cols-[160px_1fr_auto]">
          <span className="truncate pt-1">{s.name}</span>
          <span className="relative block h-3.5 rounded-full bg-tint/60">
            <span className={`block h-full min-w-3.5 rounded-full transition-[filter] group-hover:brightness-110 ${s.days >= 60 ? "bar-strong" : "bar-weak"}`} style={{ width: `${width(s.days)}%` }} />
            <span className="absolute -inset-y-1.5 border-l-2 border-dotted border-ink/60" style={{ left: `${width(60)}%` }} />
          </span>
          <span className="min-w-[68px] pt-1 text-right font-semibold tabular-nums">{s.days} days</span>
        </li>
      ))}
    </ul>
  );
}
