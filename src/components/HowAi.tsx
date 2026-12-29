import { Icon } from "./Icon";

// What is counted, and what AI adds. Keep this true to src/lib/advice.ts.
const STEPS = [
  { icon: "search", ai: false, title: "Find the ads", text: "We look for sellers who pay to advertise the same thing.", shown: "15 sellers found" },
  { icon: "bars", ai: false, title: "Count the score", text: "Fixed rules count the sellers, how long their ads ran, and their prices.", shown: "79 of 100" },
  { icon: "spark", ai: true, title: "AI reads the numbers", text: "It gets your idea and the counted numbers, and nothing else.", shown: "Your idea + evidence" },
  { icon: "chat", ai: true, title: "AI explains them", text: "You get a short summary, three risks and one small test, in simple words.", shown: "3 risks, 1 next step" },
];

export function HowAi() {
  return (
    <ol className="mt-9 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      {STEPS.map(s => (
        <li key={s.title} className="glass rounded-xl p-6">
          <span className={`grid size-14 place-items-center rounded-full border-4 border-tint ${s.ai ? "gloss-neon text-night" : "gloss text-white"}`}><Icon name={s.icon} className="size-6" /></span>
          <div className="mt-4">
            <p className="flex flex-wrap items-center justify-between gap-x-3"><strong className="text-xl font-bold [font-stretch:88%]">{s.title}</strong><span className={`rounded-full px-3 pt-0.5 text-base font-semibold ${s.ai ? "bg-accent text-night" : "bg-tint"}`}>{s.ai ? "AI, coming soon" : "Counted"}</span></p>
            <p className="mt-1 text-soft">{s.text}</p>
            <p className="mt-1 font-semibold text-brand">{s.shown}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
