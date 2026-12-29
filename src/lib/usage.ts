import type { Totals } from "./accounts";

// The free plan of Supabase, checked in December 2026 at supabase.com/pricing. Change these when the plan changes.
const MB = 1_000_000;
export const WARN = 70; // percent
export type Meter = { name: string; show: string; percent: number };
const size = (n: number) => (n >= 1000 * MB ? `${(n / 1000 / MB).toFixed(2)} GB` : `${(n / MB).toFixed(1)} MB`), people = (n: number) => n.toLocaleString("en-IN");
const meter = (name: string, used: number, most: number, say = people): Meter => ({ name, show: `${say(used)} of ${say(most)}`, percent: Math.round((used / most) * 1000) / 10 });
export const metersOf = (t: Totals) => [meter("Database size", t.database, 500 * MB, size), meter("People who logged in this month", t.month, 50_000), meter("Files", t.files, 1000 * MB, size)];
export const aiMeter = ({ used, most }: { used: number; most: number }) => meter("AI answers today", used, most);
