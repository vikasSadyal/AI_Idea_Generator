import type { Idea } from "@/lib/engine";
import { Card } from "./ReportParts";

const day = (at: string) => new Date(at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
// Compares the newest check with the one before it. Only checks of the same kind can be compared.
export function Changes({ idea }: { idea: Idea }) {
  const past = idea.history ?? [], now = past.at(-1), before = now && past.slice(0, -1).filter(p => p.kind === now.kind).at(-1);
  const rows = now && before ? ([["Score", before.score, now.score, ""], ["Sellers", before.sellers, now.sellers, ""], ["Past 60 days", before.lasting, now.lasting, ""], ["Usual price", before.price, now.price, "₹"]] as const) : [];
  const show = (n: number | null, unit: string) => (n == null ? "Not shown" : `${unit}${n}`);
  return (
    <Card title="What changed since the last check?">
      {rows.length && now && before ? (
        <><div className="overflow-x-auto"><table className="table"><thead><tr><th>What</th><th className="num">{day(before.at)}</th><th className="num">{day(now.at)}</th><th className="num">Change</th></tr></thead><tbody>
          {rows.map(([name, a, b, unit]) => <tr key={name}><td className="font-semibold">{name}</td><td className="num">{show(a, unit)}</td><td className="num">{show(b, unit)}</td><td className="num font-semibold">{a == null || b == null ? "Not known" : a === b ? "Same" : `${b > a ? "+" : "-"}${unit}${Math.abs(b - a)}`}</td></tr>)}
        </tbody></table></div><p className="mt-3 text-base text-soft">{past.length} checks saved.</p></>
      ) : <p>{now ? `First check saved on ${day(now.at)}. ` : ""}Check this idea again in a week or two, and the changes will show here.</p>}
    </Card>
  );
}
