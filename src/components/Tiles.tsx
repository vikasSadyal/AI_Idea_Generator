import { Icon } from "./Icon";

export type TileInfo = { name: string; value: React.ReactNode; note: string; icon: string; done?: number };
export const SUN = "bg-sun";

// Four numbers at the top of a screen, as on the dashboard. The first is dark. "done" (0 to 100) adds a bar.
export function Tiles({ tiles }: { tiles: TileInfo[] }) {
  return (
    <dl className="mb-3 grid [overflow-wrap:anywhere] grid-cols-2 gap-3 xl:grid-cols-4">
      {tiles.map((t, k) => (
        <div key={t.name} className={`flex min-w-0 flex-col rounded-2xl p-4 pb-3 lift-sm ${k ? "bg-paper" : SUN}`}>
          <dt className="flex items-start justify-between gap-2"><span className="pt-1 font-semibold leading-tight">{t.name}</span><span className={`grid size-8 shrink-0 place-items-center rounded-full text-brand max-sm:hidden ${k ? "bg-page" : "bg-paper"}`}><Icon name={t.icon} className="size-4" /></span></dt>
          <dd className="mt-auto"><strong className="block text-3xl font-bold leading-tight tabular-nums">{t.value}</strong>
            {t.done != null && <span className={`mb-1 mt-0.5 block h-2.5 overflow-hidden rounded-full ${k ? "bg-tint/60" : "bg-paper/70"}`}><span className="block h-full rounded-full bg-cover" style={{ width: `${t.done}%` }} /></span>}
            <span className={`block leading-snug ${k ? "text-soft" : ""}`}>{t.note}</span></dd>
        </div>
      ))}
    </dl>
  );
}
