// The town on the hills above the footer. Drawn in code, so there is nothing to download.
const TREES = [[72, 238, 1], [104, 240, 0.75], [282, 226, 0.8], [318, 212, 1.1], [352, 196, 0.75], [660, 176, 0.8], [690, 186, 1.05], [1052, 258, 1.05], [1086, 246, 0.75], [1128, 236, 1.15], [1168, 226, 0.8], [1372, 238, 1.1], [1410, 250, 0.8]];
// x, top, width, bottom
const TOWERS = [[-6, 158, 34, 300], [32, 190, 26, 300], [728, 118, 36, 300], [900, 148, 30, 310], [934, 178, 26, 310], [964, 122, 34, 310], [1002, 186, 28, 310]];

const Tree = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-2.5 12V-46h5V12zM0-14l-15-13 3-3L0-19zM0-6l15-14-3-3L0-12z" />
    <circle cy="-56" r="18" /><circle cx="-16" cy="-28" r="7.5" /><circle cx="16" cy="-22" r="7.5" />
  </g>
);
const Tower = ({ x, top, width, bottom }: { x: number; top: number; width: number; bottom: number }) => {
  const across = Math.floor((width - 6) / 9), down = Math.floor((bottom - top - 60) / 11);
  return (
    <g>
      <rect x={x} y={top} width={width} height={bottom - top} />
      <g fill="#c9bfff">{Array.from({ length: across * down }, (_, n) => <rect key={n} x={x + 5 + (n % across) * 9} y={top + 7 + Math.floor(n / across) * 11} width="5" height="6" />)}</g>
    </g>
  );
};

export function Skyline() {
  return (
    <div aria-hidden="true" className="relative left-1/2 aspect-[1440/330] w-full min-w-[880px] -translate-x-1/2 text-night">
      <svg viewBox="0 0 90 120" className="balloon absolute left-[72%] top-[4%] w-[4.6%]" fill="currentColor">
        <path d="M45 0C20 0 4 18 4 41c0 20 20 38 32 53h18c12-15 32-33 32-53C86 18 70 0 45 0z" /><path d="M37 98h16l-2 14H39z" />
        <path d="M45 0C31 0 27 22 27 41s6 38 12 53h12c6-14 12-34 12-53S59 0 45 0z" className="fill-accent" />
      </svg>
      <svg viewBox="-60 -60 120 120" className="wheel absolute left-[53.3%] top-[31%] w-[8.4%]" fill="none" stroke="currentColor">
        <circle r="46" strokeWidth="5" /><circle r="36" strokeWidth="2" /><circle r="7" fill="currentColor" />
        {Array.from({ length: 12 }, (_, n) => <g key={n} transform={`rotate(${n * 30})`}><path d="M0 0v-46" strokeWidth="2.4" /><circle cy="-52" r="5.5" fill="currentColor" stroke="none" /></g>)}
      </svg>
      <svg viewBox="0 0 1440 330" className="absolute inset-0 size-full" fill="currentColor">
        <defs>
          <linearGradient id="paint" x2="1" y2="1"><stop stopColor="var(--color-bright)" /><stop offset="1" stopColor="var(--color-cover)" /></linearGradient>
          <linearGradient id="roof" y2="1" x2="0"><stop stopColor="#8d7aff" /><stop offset="1" stopColor="#6047f5" /></linearGradient>
        </defs>
        {/* Legs of the big wheel */}
        <path d="m826 162 5 0 26 86h-9zM823 162h5l-22 86h-9z" />
        {TOWERS.map(([x, top, width, bottom]) => <Tower key={x} x={x} top={top} width={width} bottom={bottom} />)}
        {TREES.map(([x, y, s]) => <Tree key={x} x={x} y={y} s={s} />)}
        {/* A domed hall */}
        <path d="M868 290v-80h-4v-6h8c0-16 8-24 17-30v-12h3v12c9 6 17 14 17 30h8v6h-4v80z" />
        <path d="M0 252C110 238 170 252 250 236 345 217 385 130 482 130c55 0 72 26 110 28 84 4 140 44 210 68 80 27 150 40 200 32 90-14 140-42 230-42 92 0 150 20 208 46v70H0z" />

        {/* Auto-rickshaw */}
        <g transform="translate(128 146) rotate(-2 65 90)">
          <ellipse cx="66" cy="97" rx="66" ry="6" fill="#000" opacity=".25" />
          <path d="M36 24h50l22 26H70v12H36z" fill="#f2e9ff" />
          <path d="M38 40h20c3 0 5 2 5 5v18H38z" fill="var(--color-night)" />
          <path d="M6 50V24C6 10 14 3 30 3h50c9 0 14 4 16 12H46c-6 0-9 3-9 9v26z" fill="url(#roof)" />
          <path d="m88 14 22 38" stroke="var(--color-night)" strokeWidth="4" strokeLinecap="round" />
          <path d="M5 48h33v16h30V50h40c12 4 19 14 20 28v7h-8a16 16 0 0 0-32 0H47a16 16 0 0 0-32 0H8c-3 0-4-2-4-5z" fill="url(#paint)" />
          <path d="M5 55h33v5H5zM68 55h50l4 5H68z" fill="#fff" />
          <path d="m80 50-6-12h9" stroke="var(--color-night)" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="124" cy="68" r="5" fill="var(--color-accent)" />
          {[31, 104].map(x => <g key={x}><circle cx={x} cy="86" r="12.5" fill="#1b013b" stroke="var(--color-bright)" strokeWidth="1.5" /><circle cx={x} cy="86" r="5" fill="#f2e9ff" /></g>)}
        </g>

        {/* Street stall */}
        <g transform="translate(1206 110)">
          <ellipse cx="72" cy="112" rx="78" ry="6" fill="#000" opacity=".25" />
          <path d="M12 30h120v80H12z" fill="#f2e9ff" /><path d="M10 30h5v82h-5zM129 30h5v82h-5z" fill="var(--color-night)" />
          <path d="M20 50h104v3H20z" fill="var(--color-night)" />
          {[26, 41, 56, 71, 86, 101].map((x, n) => <rect key={x} x={x} y={53} width="11" height={n % 2 ? 15 : 11} rx="1.5" fill={n % 2 ? "var(--color-accent)" : "var(--color-bright)"} stroke="var(--color-night)" strokeWidth=".8" />)}
          <path d="M4 76h136l-4 36H8z" fill="url(#paint)" /><path d="M4 76h136v6H4z" fill="#fff" />
          <path d="M14 4h116l16 26H-2z" fill="#fff" stroke="var(--color-night)" strokeWidth="1" />
          {[0, 2, 4, 6].map(n => <path key={n} d={`M${14 + n * 16.57} 4h16.57L${-2 + (n + 1) * 21.14} 30h-21.14z`} fill="url(#roof)" />)}
          {Array.from({ length: 7 }, (_, n) => <path key={n} d={`M${-2 + n * 21.14} 30h21.14a10.57 9 0 0 1-21.14 0z`} fill={n % 2 ? "#fff" : "#6047f5"} stroke="var(--color-night)" strokeWidth=".8" />)}
        </g>
      </svg>
    </div>
  );
}
