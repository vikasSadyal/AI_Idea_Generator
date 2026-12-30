import type { Check, Idea } from "./engine";
import { searchWords } from "./checks";
import { changeIdea } from "./store";

// Facts read live from open services: Google News, the App Store in India, Hacker News and, with a key, YouTube. No AI here.
export type News = { title: string; url: string; from: string; at: string };
export type App = { name: string; url: string; stars: number; ratings: number; price: string; likes: string[]; gripes: string[] };
export type Signals = { at: string; words: string; news: News[] | null; market: News[] | null; apps: App[] | null; launches: { count: number; top: { title: string; url: string; points: number }[] } | null; videos: { count: number; top: { title: string; url: string }[] } | null };

const running = new Map<string, Promise<Signals | null>>();
export const fresh = (i: Pick<Idea, "check" | "signals">) => Boolean(i.signals && (!i.check || i.signals.at >= i.check.at));
// Reads them once for each scan. Two callers at the same time share one request. null means it didn't work.
// "searching" are the words of a scan that has just begun, so these facts are ready when it ends.
export function readSignals(idea: Idea, searching = ""): Promise<Signals | null> {
  if (!searching && fresh(idea)) return Promise.resolve(idea.signals!);
  const now = running.get(idea.id);
  if (now) return now;
  const words = searching || idea.check?.words || searchWords(idea.base);
  const job = fetch("/api/signals", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ words }) })
    .then(async res => { if (!res.ok) return null; const s = await res.json() as Signals; changeIdea(idea.id, { signals: s }); return s; }).catch(() => null).finally(() => running.delete(idea.id));
  running.set(idea.id, job);
  return job;
}

// The same facts as short lines, for the AI and for the copied report.
export function signalLines(s: Signals | null | undefined): string[] {
  if (!s) return [];
  const list = (name: string, items: string[]) => (items.length ? [`${name}: ${items.join("; ")}`.slice(0, 700)] : []);
  return [
    ...list("Headlines about the market's size, from Google News", (s.market ?? []).map(n => `${n.title} (${n.from})`)), ...list("News from the last year", (s.news ?? []).slice(0, 4).map(n => `${n.title} (${n.from})`)),
    ...list("Apps in the App Store in India", (s.apps ?? []).map(a => `${a.name}, ${a.stars} of 5 from ${a.ratings} ratings, ${a.price}`)), ...list("What people complain about in reviews of these apps", (s.apps ?? []).flatMap(a => a.gripes.map(x => `${a.name}: ${x}`))),
    ...(s.launches ? [`Launches on Hacker News with these words: ${s.launches.count}`] : []), ...(s.videos ? [`Videos on YouTube with these words, by YouTube's own estimate: ${s.videos.count}`] : []),
  ];
}

// How easy it is to get on Google's first page: our own rule, from the page the scan read.
const BIG = /(^|\.)(youtube|wikipedia|amazon|flipkart|justdial|linkedin|indeed|naukri|quora|reddit|facebook|instagram|google|apple|microsoft|indiamart|swiggy|zomato|medium|udemy|coursera|shopify|zoho|canva|meesho|myntra|urbancompany|g2|capterra|trustpilot|tripadvisor|makemytrip|practo|byjus|adobe|github)\.|\.gov(\.in)?$|\.nic\.in$/;
export function firstPage(check: Check | undefined) {
  const g = check?.google, results = g?.results ?? [], searched = (check?.keywords?.map(k => k.words) ?? [check?.words ?? ""]).map(k => k.toLowerCase().split(/\s+/).filter(w => w.length > 2)).filter(words => words.length);
  if (!g || results.length < 3) return null;
  const host = (url: string) => { try { return new URL(url).hostname.toLowerCase(); } catch { return ""; } };
  const big = results.filter(r => BIG.test(host(r.url))).length, exact = results.filter(r => searched.some(words => words.every(w => r.title.toLowerCase().includes(w)))).length;
  const easy = 100 - Math.round((big / results.length) * 45 + (exact / results.length) * 40 + (g.ads ? 15 : 0));
  return { easy, word: easy >= 67 ? "Easier" : easy >= 34 ? "Medium" : "Hard", big, exact, all: results.length, ads: g.ads };
}

// The months that were above and below the average, from two years of Google Trends.
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export function season(points: number[] | undefined, at: string) {
  if (!points || points.length < 24) return null;
  const end = new Date(at), months = points.map((n, k) => { const d = new Date(end.getFullYear(), end.getMonth() - (points.length - 1 - k), 1); return { n, month: d.getMonth(), name: MONTH[d.getMonth()], year: d.getFullYear() }; });
  const all = points.reduce((a, b) => a + b, 0) / points.length;
  // A month counts only when it was on the same side of the average of its own year both times.
  const side = (up: boolean) => MONTH.filter((_, m) => [0, 12].every(from => { const year = months.slice(from, from + 12), mean = year.reduce((a, x) => a + x.n, 0) / 12, x = year.find(y => y.month === m); return Boolean(x) && mean > 0 && (up ? x!.n >= mean * 1.15 : x!.n <= mean * .85); }));
  return { months, all, strong: side(true), weak: side(false) };
}
