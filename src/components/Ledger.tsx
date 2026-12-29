import Image from "next/image";
import bars from "../../public/ledger-bars.webp";
import book from "../../public/ledger-book.webp";

// Where each bar's strip starts and ends across the picture, in percent.
const EDGES = [0, 22.4, 31, 39, 47, 55, 62.5, 70.5, 100];

// The 3D account book, drawn ahead of time (see tools/ledger) so visitors only download two pictures.
export function Ledger({ sellers }: { sellers: { name: string; days: number }[] }) {
  const picture = { sizes: "(min-width: 1100px) 1100px, 130vw" } as const;
  return (
    <div role="img" aria-label={`An open account book with a bar for each seller. Days running: ${sellers.map(s => s.days).join(", ")}.`} className="ledger relative mx-auto aspect-[1.62] w-[min(1100px,100vw)] max-sm:left-1/2 max-sm:w-[130vw] max-sm:-translate-x-1/2">
      <Image alt="" {...picture} src={book} className="absolute inset-0 size-full" />
      <div className="ledger-strips absolute inset-0">
        {EDGES.slice(1).map((end, n) => {
          const start = EDGES[n], wide = end - start;
          return (
            <div key={end} className="ledger-strip" style={{ left: `${start}%`, width: `${wide}%`, "--n": n } as React.CSSProperties}>
              <div><Image alt="" {...picture} src={bars} className="absolute top-0 h-full max-w-none" style={{ width: `${10000 / wide}%`, left: `${(-start / wide) * 100}%` }} /></div>
            </div>
          );
        })}
      </div>
      <Image alt="" {...picture} src={bars} className="ledger-whole absolute inset-0 size-full" />
    </div>
  );
}
