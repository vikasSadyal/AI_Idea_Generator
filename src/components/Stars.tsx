const STAR = "m10 1.5 2.6 5.6 6.1.7-4.5 4.2 1.2 6L10 15l-5.4 3 1.2-6L1.3 7.8l6.1-.7Z";
const row = (fill: string) => <svg viewBox="0 0 110 20" className="h-5 w-[110px] max-w-none" fill={fill}>{[0, 1, 2, 3, 4].map(n => <path key={n} d={STAR} transform={`translate(${n * 22.5} 0)`} />)}</svg>;

// Shows an evidence score out of 100 as five stars, filled as far as the score goes. Not a customer rating:
// always put the score in words beside it.
export const Stars = ({ score }: { score: number }) => (
  <span aria-hidden="true" className="relative block shrink-0">
    {row("#c4c4c4")}
    <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${score}%` }}>{row("#ffc800")}</span>
  </span>
);
