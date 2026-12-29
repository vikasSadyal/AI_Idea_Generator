import { useId } from "react";

// An open box with a lit bulb, a score card and a rupee coin coming out of it. Only a picture, so screen readers skip it.
export function BoxArt({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 400 340" aria-hidden="true" className={`mx-auto w-full max-w-md ${className}`}>
      <defs>
        <radialGradient id={`${id}glow`}><stop stopColor="#ffd21f" stopOpacity=".5" /><stop offset="1" stopColor="#ffd21f" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}bulb`} cx=".36" cy=".3" r=".8"><stop stopColor="#fffbd0" /><stop offset=".4" stopColor="#ffe11f" /><stop offset="1" stopColor="#ffb800" /></radialGradient>
        <linearGradient id={`${id}side`} x2="0" y2="1"><stop stopColor="#4b4849" /><stop offset="1" stopColor="#1b191a" /></linearGradient>
        <linearGradient id={`${id}flap`} x2="1" y2="1"><stop stopColor="#5c5859" /><stop offset="1" stopColor="#343132" /></linearGradient>
      </defs>
      <ellipse cx="200" cy="170" rx="200" ry="170" fill={`url(#${id}glow)`} />
      <ellipse cx="200" cy="318" rx="120" ry="9" fill="#000" opacity=".3" />
      <path d="M96 190h208l-22-34H118z" fill="#121011" />
      {/* Score card, graph and coin */}
      <g transform="rotate(-14 130 130)"><rect x="96" y="82" width="74" height="104" rx="12" fill="#fff" /><text x="133" y="126" textAnchor="middle" fontSize="34" fontWeight="700" fill="#161415">79</text><path d="M110 142h46M110 154h34" stroke="#cfcfcf" strokeWidth="6" strokeLinecap="round" /></g>
      <g transform="rotate(13 270 130)"><rect x="236" y="88" width="78" height="98" rx="12" fill="#ffd83a" /><path d="m250 142 14-14 12 9 24-27" fill="none" stroke="#161415" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /><path d="M289 109h12v12" fill="none" stroke="#161415" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></g>
      <g transform="translate(200 108) scale(3.400) translate(-24 -23)">
        <g stroke="#ffb800" strokeWidth="1.300" strokeLinecap="round">{[-73, -37, 0, 37, 73].map(turn => <path key={turn} d="M24 5.600V2.800" transform={`rotate(${turn} 24 19.800)`} />)}</g>
        <path d="M24 9.2A10.6 10.6 0 0 0 17.3 28c1.3 1.1 1.8 2.2 1.9 3.6h9.6c.1-1.4.6-2.5 1.9-3.6A10.6 10.6 0 0 0 24 9.2Z" fill={`url(#${id}bulb)`} stroke="#161415" strokeWidth=".9" strokeLinejoin="round" />
        <path d="M17.800 19.500a6.400 6.400 0 0 1 4.300-6" fill="none" stroke="#fff" strokeWidth="1.500" strokeLinecap="round" />
        <g fill="#161415"><rect x="19.200" y="32.500" width="9.600" height="2.900" rx="1.400" /><rect x="20.600" y="36.200" width="6.800" height="2.700" rx="1.350" /></g>
      </g>
      {/* The box in front of them */}
      <path d="M96 190 54 158l54-14 30 46zM304 190l42-32-54-14-30 46z" fill={`url(#${id}flap)`} />
      <path d="M96 190h208l-10 118a8 8 0 0 1-8 7H114a8 8 0 0 1-8-7z" fill={`url(#${id}side)`} stroke="#6b6768" strokeWidth="1.500" />
      <circle cx="200" cy="254" r="24" fill="#ffd83a" /><path d="M191 243h18M191 251h18M192 243c14 0 14 15 0 15l13 11" fill="none" stroke="#161415" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" />
      {/* Small tiles in the air */}
      {([[40, 70, -14, "M-7 0h14M0-7v14"], [354, 62, 12, "m-7 1 5 5 9-11"], [26, 214, 10, "M-7 6v-6M0 6V-7M7 6v-9"], [372, 206, -10, "M-7-5H7V4H-1l-5 5V4h-1z"]] as const).map(([x, y, r, d]) => <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}><rect x="-18" y="-18" width="36" height="36" rx="10" fill="#3f3c3d" stroke="#6b6768" /><path d={d} fill="none" stroke="#ffd83a" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" /></g>)}
    </svg>
  );
}
