import { Mind, MINDS } from "./Logo";

// Two tunnels run down to Synthesis in the middle: Claude then ChatGPT on the left, Gemini then Perplexity on the right.
// None of them is connected yet, so the note below must stay until they are.
// Computers see the wide board around the text; phones and tablets see the narrow one below it.
const BOARDS = {
  wide: { w: 984, h: 536, x: 64, y: 100, end: 446, turn: 280, stop: .5, show: "absolute inset-x-0 top-0 mx-auto hidden lg:max-xl:block" },
  big: { w: 1200, h: 536, x: 80, y: 100, end: 446, turn: 330, stop: .5, show: "absolute inset-x-0 top-0 mx-auto hidden xl:max-[1700px]:block" },
  huge: { w: 1640, h: 536, x: 90, y: 100, end: 446, turn: 440, stop: .5, show: "absolute inset-x-0 top-0 mx-auto hidden min-[1700px]:block" },
  narrow: { w: 300, h: 442, x: 54, y: 88, end: 350, turn: 88, stop: .3, show: "relative mx-auto mt-8 lg:hidden" },
};
const LINES = Array.from({ length: 13 }, (_, n) => n - 6);
const JOIN = <path d="M5.5 2.5c0 6 6.5 5 6.5 10m6.5-10c0 6-6.5 5-6.5 10V21m-4-4 4 4 4-4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />;

function Node({ name, job, x, y, label = "top-12", mind, children }: { name: string; job: string; x: number; y: number; label?: string; mind?: keyof typeof MINDS; children?: React.ReactNode }) {
  return (
    <li className="absolute whitespace-nowrap text-center text-white" style={{ left: x, top: y }}>
      <span className="mind">{mind ? <Mind name={mind} /> : <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">{children}</svg>}</span>
      <span className={`absolute -translate-x-1/2 ${label}`}><strong className="block text-xl font-bold leading-none">{name}</strong><span className="block text-base leading-tight">{job}</span></span>
    </li>
  );
}

export function Minds({ size }: { size: keyof typeof BOARDS }) {
  const { w, h, x, y, end, turn, stop, show } = BOARDS[size];
  const middle = w / 2, bend = end - (end - y) * .13;
  const tunnel = (shift: number) => `M${x + shift * 3.6} ${y}C${x + shift * 3.6} ${bend - shift * 3} ${turn} ${end - shift * 3} ${middle} ${end - shift * 3}`;
  // The same curve as two easings, one sideways and one down, so each spark stays on its line.
  const sideways = `cubic-bezier(.333, 0, .667, ${(turn - x) / (middle - x)})`, down = `cubic-bezier(.333, ${(bend - y) / (end - y)}, .667, 1)`;
  // Where the second helper sits on the tunnel.
  const on = (a: number, b: number, c: number, d: number) => (1 - stop) ** 3 * a + 3 * (1 - stop) ** 2 * stop * b + 3 * (1 - stop) * stop ** 2 * c + stop ** 3 * d;
  const stopX = on(x, x, turn, middle), stopY = on(y, bend, end, end);
  const beside = size !== "narrow" ? "top-12" : "top-11 rounded-md bg-night px-2 pb-0.5 pt-1.5 [&>span]:hidden";
  return (
    <figure className={show} style={{ width: w }}>
      <div className="relative" style={{ height: h }}>
        <svg viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 size-full" fill="none" aria-hidden="true">
          {[undefined, `matrix(-1 0 0 1 ${w} 0)`].map((flip, side) => (
            <g key={side} transform={flip} className="tunnel" stroke="#eeeaff">
              <path d={tunnel(0)} strokeWidth="42" strokeOpacity=".18" />
              {LINES.map(n => <path key={n} d={tunnel(n)} strokeWidth={n ? .8 : 2.4} strokeOpacity={n ? .55 - Math.abs(n) * .05 : 1} />)}
            </g>
          ))}
        </svg>
        {[1, -1].map(side => [0, 1].map(k => {
          const animationDelay = `${(side < 0 ? -.9 : 0) - k * 1.8}s`;
          return <i key={`${side}${k}`} aria-hidden="true" className="spark" style={{ left: side > 0 ? x : w - x, top: y, "--run": `${side * (middle - x)}px`, "--drop": `${end - y}px`, animationDelay, animationTimingFunction: sideways } as React.CSSProperties}><b style={{ animationDelay, animationTimingFunction: down }} /></i>;
        }))}
        <ul>
          <Node name="Claude" job="Deep reasoning" x={x} y={y} label="bottom-11" mind="claude" />
          <Node name="ChatGPT" job="Clear wording" x={stopX} y={stopY} label={`${beside} lg:-ml-6`} mind="chatgpt" />
          <Node name="Synthesis" job="One clear answer" x={middle} y={end}>{JOIN}</Node>
          <Node name="Gemini" job="Fast reading" x={w - x} y={y} label="bottom-11" mind="gemini" />
          <Node name="Perplexity" job="Web sources" x={w - stopX} y={stopY} label={`${beside} lg:ml-6`} mind="perplexity" />
        </ul>
      </div>
      <figcaption className="text-center text-base text-white">Coming soon. Real ads will still decide the score.</figcaption>
    </figure>
  );
}
