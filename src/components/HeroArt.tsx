import { Google } from "./GoogleButton";
import { Facebook, Mind, MINDS, Trends } from "./Logo";

const GLASS = "M24 9.2A10.6 10.6 0 0 0 17.3 28c1.3 1.1 1.8 2.2 1.9 3.6h9.6c.1-1.4.6-2.5 1.9-3.6A10.6 10.6 0 0 0 24 9.2Z";
const G = () => <span className="grid size-1/2 [&>svg]:mb-0 [&>svg]:size-full"><Google /></span>;
// Tiles around the bulb: where they stand (in % of the picture), how they lean, and what is on them.
const TILES: { left: number; top: number; lean: number; mind?: keyof typeof MINDS; icon?: React.ComponentType<{ className?: string }> }[] = [
  { left: 24.1, top: 4.8, lean: -14, mind: "chatgpt" },
  { left: 60.9, top: 4.8, lean: 12, mind: "gemini" },
  { left: 83.4, top: 33.1, lean: 9, mind: "perplexity" },
  { left: 75.6, top: 68.4, lean: -8, icon: Trends },
  { left: 42.5, top: 84.5, lean: 4, icon: G },
  { left: 9.4, top: 68.4, lean: 11, icon: Facebook },
  { left: 1.6, top: 33.1, lean: -9, mind: "claude" },
];
// The bulb of the logo, with the places we look around it. Only a picture, so screen readers skip it.
export function HeroArt() {
  return (
    <div aria-hidden="true" className="hero-art">
      <svg viewBox="0 0 48 48" className="absolute inset-0 size-full">
        <defs>
          <radialGradient id="ha-glow"><stop stopColor="#ffd21f" stopOpacity=".55" /><stop offset="1" stopColor="#ffd21f" stopOpacity="0" /></radialGradient>
          <radialGradient id="ha-bulb" cx=".36" cy=".3" r=".8"><stop stopColor="#fffbd0" /><stop offset=".4" stopColor="#ffe11f" /><stop offset="1" stopColor="#ffb800" /></radialGradient>
        </defs>
        <g fill="none" stroke="#c9c9c9" strokeWidth=".18" strokeDasharray=".7 .7"><circle cx="24" cy="24" r="14.5" /><circle cx="24" cy="24" r="20.5" /></g>
        <circle cx="24" cy="21" r="17" fill="url(#ha-glow)" />
        <g transform="translate(24 23.500) scale(.92) translate(-24 -23.500)">
          <g stroke="#ff9d00" strokeWidth="1.1" strokeLinecap="round">{[-110, -73, -37, 0, 37, 73, 110].map(turn => <path key={turn} d="M24 5.600V3.200" transform={`rotate(${turn} 24 19.800)`} />)}</g>
          <path d={GLASS} fill="url(#ha-bulb)" stroke="#242223" strokeWidth=".7" strokeLinejoin="round" />
          <path d="M17.800 19.500a6.400 6.400 0 0 1 4.300-6" fill="none" stroke="#fff" strokeWidth="1.500" strokeLinecap="round" />
          <path d="M21.500 31.200v-7l-2-2.800M26.500 31.200v-7l2-2.800M19.500 21.400c1.500 1.600 3 1.600 4.500 0 1.500 1.600 3 1.600 4.500 0" fill="none" stroke="#242223" strokeWidth=".6" strokeLinecap="round" strokeLinejoin="round" />
          <g fill="#242223"><rect x="19.200" y="32.500" width="9.600" height="2.900" rx="1.400" /><rect x="20.600" y="36.200" width="6.800" height="2.700" rx="1.350" /></g>
        </g>
      </svg>
      {TILES.map((t, n) => <span key={n} className="hero-tile" style={{ left: `${t.left}%`, top: `${t.top}%`, "--lean": `${t.lean}deg`, animationDelay: `${n * -1.1}s` } as React.CSSProperties}>{t.mind ? <Mind name={t.mind} className="size-1/2" /> : t.icon && <t.icon className="size-1/2" />}</span>)}
    </div>
  );
}
