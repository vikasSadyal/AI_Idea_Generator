import { STRONG, type Idea } from "@/lib/engine";

// A bar for each idea, up to seven. Solid bars are strong ideas, striped ones are weaker.
export function ScoreBars({ ideas, open }: { ideas: Idea[]; open: (id: string) => void }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-5"><h2 className="text-xl">Idea scores</h2><span className="flex gap-4 text-soft"><span className="flex items-center gap-2"><i className="mb-1 size-3 rounded-full bg-[var(--bar-a)]" />{STRONG} or more</span><span className="flex items-center gap-2"><i className="stripes mb-1 size-3 rounded-full" />Weaker</span></span></div>
      <ul className="mt-3 flex h-36 items-stretch gap-2 sm:gap-4">
        {ideas.map(i => {
          const score = i.evidence!.score, strong = score >= STRONG;
          return (
            <li key={i.id} className="min-w-0 max-w-20 flex-1">
              <button onClick={() => open(i.id)} title={i.title} aria-label={`${i.title}, ${score} of 100. Open it`} className="group flex size-full flex-col items-center justify-end">
                <span className="flex w-full max-w-12 flex-1 items-end"><span className={`flex w-full justify-center rounded-3xl pt-2 font-semibold leading-none tabular-nums transition-transform group-hover:scale-105 motion-reduce:transition-none ${strong ? "bg-[linear-gradient(var(--bar-b),var(--bar-a))] text-night" : "stripes"}`} style={{ height: `max(2rem, ${score}%)` }}><span className={strong ? "" : "h-fit rounded-full bg-paper px-1.5 pt-1"}>{score}</span></span></span>
                <span className="mt-1.5 w-full truncate text-center text-soft">{i.base.split(" ")[0]}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

// How long each seller has kept an ad running, as standing bars. Solid from 60 days on.
export function AdBars({ sellers }: { sellers: { name: string; days: number }[] }) {
  const max = Math.max(60, ...sellers.map(s => s.days));
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-5"><h2 className="text-xl">Days each seller has kept paying for ads</h2><span className="flex gap-4 text-soft"><span className="flex items-center gap-2"><i className="mb-1 size-3 rounded-full bg-[var(--bar-a)]" />60 or more</span><span className="flex items-center gap-2"><i className="stripes mb-1 size-3 rounded-full" />Fewer</span></span></div>
      <ul className="mt-3 flex h-40 items-stretch gap-2 sm:gap-4">
        {sellers.slice(0, 8).map((s, n) => (
          <li key={`${s.name}-${n}`} title={`${s.name}: ${s.days} days`} className="flex min-w-0 max-w-24 flex-1 flex-col items-center justify-end">
            <span className="flex w-full max-w-12 flex-1 items-end"><span className={`flex w-full justify-center rounded-3xl pt-2 font-semibold leading-none tabular-nums ${s.days >= 60 ? "bg-[linear-gradient(var(--bar-b),var(--bar-a))] text-night" : "stripes"}`} style={{ height: `max(2rem, ${(s.days / max) * 100}%)` }}><span className={s.days >= 60 ? "" : "h-fit rounded-full bg-paper px-1.5 pt-1"}>{s.days}</span></span></span>
            <span className="mt-1.5 w-full truncate text-center text-soft">{s.name}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

// Half a circle that fills with the steps done.
export function Gauge({ done, of }: { done: number; of: number }) {
  const arc = "M14 70 A56 56 0 0 1 126 70";
  return (
    <div className="relative mx-auto w-full max-w-40" role="img" aria-label={`${done} of ${of} steps done`}>
      <svg viewBox="0 0 140 84" fill="none" strokeWidth="22" strokeLinecap="round" aria-hidden="true">
        <defs><pattern id="gauge-stripes" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" stroke="var(--color-edge)" strokeWidth="2.5" /></pattern></defs>
        <path d={arc} stroke="url(#gauge-stripes)" />
        {done > 0 && <path d={arc} pathLength={of} strokeDasharray={`${done} ${of * 2}`} stroke="var(--bar-a)" />}
      </svg>
      <p className="absolute inset-x-0 bottom-0 text-center leading-none"><strong className="block text-3xl font-bold">{done} of {of}</strong><span className="text-soft">steps done</span></p>
    </div>
  );
}

// The score as a half circle. Without a score it stays striped.
export function ScoreDial({ score, small }: { score: number | null; small?: boolean }) {
  const arc = "M14 70 A56 56 0 0 1 126 70";
  return (
    <div className={`relative mx-auto w-full ${small ? "max-w-32" : "max-w-52"}`} role="img" aria-label={score == null ? "No score yet" : `Score ${score} of 100`}>
      <svg viewBox="0 0 140 84" fill="none" strokeWidth="20" strokeLinecap="round" aria-hidden="true">
        <defs><pattern id="dial-stripes" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" stroke="var(--color-edge)" strokeWidth="2.5" /></pattern></defs>
        <path d={arc} stroke="url(#dial-stripes)" />
        {score != null && score > 0 && <path d={arc} pathLength={100} strokeDasharray={`${score} 200`} stroke={score >= STRONG ? "var(--bar-a)" : "var(--color-edge)"} />}
      </svg>
      <p className="absolute inset-x-0 bottom-0 text-center leading-none"><strong className={`block font-bold ${small ? "text-3xl" : "text-5xl"}`}>{score ?? "?"}</strong><span className="text-soft">{score == null ? "no score yet" : "of 100"}</span></p>
    </div>
  );
}
