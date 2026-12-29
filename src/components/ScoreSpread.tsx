import research from "@/data/research.json";
import { STRONG } from "@/lib/engine";

const BANDS = Array.from({ length: 9 }, (_, n) => research.topics.filter(t => Math.min(8, Math.floor(t.evidence.score / 10)) === n).length);
const most = Math.max(...BANDS);
export const TOPICS = research.topics.length;
export const TOP_SCORE = Math.max(...research.topics.map(t => t.evidence.score));
export const { ads: ADS, sellers: SELLERS_READ } = research;
export const STRONG_TOPICS = research.topics.filter(t => t.evidence.score >= STRONG).length;

// How many of the subjects we researched got each score.
export function ScoreSpread() {
  return (
    <figure>
      <div role="img" aria-label={`Scores of ${TOPICS} subjects. ${BANDS.map((n, i) => `${i * 10} to ${i * 10 + 9}: ${n}`).join(". ")}.`} className="grid h-64 grid-cols-9 items-end gap-2 border-b border-line bg-[repeating-linear-gradient(to_top,transparent_0_24.5%,var(--color-line)_24.5%_24.9%,transparent_24.9%_25%)] sm:gap-4">
        {BANDS.map((n, i) => <span key={i} className="flex h-full flex-col justify-end text-center font-semibold tabular-nums"><span className="mx-auto mb-0.5 bg-paper px-1.5 leading-none">{n}</span><i className={`column mx-auto block w-full max-w-12 ${i * 10 >= STRONG ? "bar-strong" : "bar-weak"}`} style={{ height: `${n / most * 86}%` }} /></span>)}
      </div>
      <div aria-hidden="true" className="mt-1 grid grid-cols-9 gap-2 text-center text-base text-soft tabular-nums">{BANDS.map((_, i) => <span key={i}>{i * 10}+</span>)}</div>
      <figcaption className="mt-3 text-base text-soft">Evidence score, and how many of our {TOPICS} subjects got it. Bars in full colour are {STRONG} or more. Facebook ads in India, 23 December 2026.</figcaption>
    </figure>
  );
}
