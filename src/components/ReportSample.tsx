import { STRONG } from "@/lib/engine";
import { LifeChart } from "./LifeChart";

type Props = { title: string; score: number; sellers: number; lasting: number; byHand: number; price: string; first: string; days: number[]; seen: string };

const Share = ({ part, all, label }: { part: number; all: number; label: string }) => (
  <div>
    <p className="flex items-baseline justify-between gap-3"><span>{label}</span><span className="font-semibold tabular-nums">{part} of {all}</span></p>
    <div aria-hidden="true" className="mt-1 h-3.5 overflow-hidden rounded-full bg-tint/60"><div className="bar-strong h-full rounded-full" style={{ width: `${(part / all) * 100}%` }} /></div>
  </div>
);

// A sample report with its graphs. All numbers are from our saved research.
export function ReportSample({ title, score, sellers, lasting, byHand, price, first, days, seen }: Props) {
  return (
    <div className="sheet grid gap-x-12 gap-y-6 p-6 md:p-8 lg:grid-cols-2">
      <div>
      <p className="text-soft">Sample, from our research on {seen}</p>
      <h3 className="mt-1 text-3xl font-bold [font-stretch:88%]">{title}</h3>
      <div className="mt-5 flex flex-wrap items-end gap-x-5 gap-y-3"><span className="text-8xl font-bold leading-[.8] text-brand [font-stretch:76%]">{score}</span><span className="bar-accent shrink-0 whitespace-nowrap rounded-full px-5 max-sm:px-4 max-sm:text-lg pb-1.5 pt-3 text-xl font-bold leading-none text-night">Go ahead and test it</span></div>
      <div role="img" aria-label={`Score ${score} of 100. ${STRONG} or more is strong.`} className="mt-5">
        <div className="relative h-3.5 rounded-full bg-tint/60"><div className="bar-strong h-full rounded-full" style={{ width: `${score}%` }} /><i className="absolute -inset-y-1.5 border-l-2 border-dotted border-ink/60" style={{ left: `${STRONG}%` }} /></div>
        <p className="relative mt-1.5 h-6 text-base text-soft"><span className="absolute left-0">0</span><span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${STRONG}%` }}>{STRONG} is strong</span><span className="absolute right-0">100</span></p>
      </div>
      </div>
      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
      <h4 className="text-lg font-semibold">How long sellers keep their ads running</h4>
      <p className="mb-2 text-base text-soft">{days.length} of the {sellers} sellers. The line marks 60 days.</p>
      <LifeChart sellers={days.map((d, n) => ({ name: `Seller ${n + 1}`, days: d }))} />
      </div>
      <div>
      <div className="grid gap-4 sm:grid-cols-2"><Share part={lasting} all={sellers} label="Past 60 days" /><Share part={byHand} all={sellers} label="Take orders by chat" /></div>
      <p className="mt-5 border-t border-line pt-4"><strong className="font-semibold">Typical price:</strong> ₹{price}</p>
      <p className="mt-2"><strong className="font-semibold">Watch out:</strong> {sellers} sellers are already advertising. You need one clear difference.</p>
      <p className="mt-2"><strong className="font-semibold">First step:</strong> {first}</p>
      </div>
    </div>
  );
}
