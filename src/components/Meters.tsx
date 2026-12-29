import Link from "next/link";
import { WARN, type Meter } from "@/lib/usage";

// Red is used only here: it means a free limit is near.
const RED = "bg-[#c81e1e]";
export const Bar = ({ percent }: { percent: number }) => <span className="block h-2.5 w-full overflow-hidden rounded-full bg-tint" aria-hidden="true"><span className={`block h-full rounded-full ${percent >= WARN ? RED : "bg-cover"}`} style={{ width: `${Math.min(100, Math.max(percent, 1))}%` }} /></span>;

// In the bar at the top of every admin page: the limit that is closest to full.
export function UsagePill({ meters, off }: { meters: Meter[]; off: boolean }) {
  const top = [...meters].sort((a, b) => b.percent - a.percent)[0], hot = top.percent >= WARN;
  return <Link href="/admin/usage" className={`w-40 rounded-xl px-3 pb-2 pt-2 leading-none ${hot ? `${RED} text-white` : "bg-paper"}`} title={`${top.name}: ${top.show}`}><span className="flex justify-between gap-2 pb-1.5 pt-0.5"><span>{off ? "AI today" : "Free plan"}</span><strong className="tabular-nums">{top.percent}%</strong></span>{hot ? <span className="block h-2.5 overflow-hidden rounded-full bg-white/40" aria-hidden="true"><span className="block h-full rounded-full bg-paper" style={{ width: `${Math.min(100, top.percent)}%` }} /></span> : <Bar percent={top.percent} />}</Link>;
}
export function UsageAlert({ meters }: { meters: Meter[] }) {
  const hot = meters.filter(m => m.percent >= WARN);
  return hot.length > 0 && <p role="alert" className={`mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl px-4 py-2.5 text-white ${RED}`}><span className="min-w-0 flex-1 basis-60 pt-1 font-semibold">{hot.map(m => `${m.name}: ${m.percent}% of the free limit is used.`).join(" ")}</span><Link href="/admin/usage" className="btn">See what to do</Link></p>;
}
