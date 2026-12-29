import "server-only";
import type { News } from "./signals";

// Reads Google News. Used for the news about an idea, and for headlines about the size of its market.
export const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
export const get = (url: string) => fetch(url, { signal: AbortSignal.timeout(8000), cache: "no-store" }).then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res; });
export const safe = <T>(job: Promise<T>) => job.catch(() => null);
export const plain = (s: string) => s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(0x10ffff, Number(n)))).replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

export async function news(query: string): Promise<News[]> {
  const xml = await (await get(`https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-IN&gl=IN&ceid=IN:en`)).text();
  return (xml.match(/<item>[\s\S]*?<\/item>/g) ?? []).slice(0, 40).map(item => {
    const tag = (name: string) => plain(item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1] ?? ""), from = text(tag("source"), 60), at = new Date(tag("pubDate"));
    return { title: text(tag("title"), 200).replace(new RegExp(` - ${from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`), ""), url: tag("link"), from, at: Number.isNaN(at.getTime()) ? "" : at.toISOString() };
  }).filter(n => n.title && n.url.startsWith("https://news.google.com/"));
}
export const has = (title: string, words: string[]) => words.filter(w => title.toLowerCase().includes(w)).length;
// Words that say nothing about the subject, so a match on them alone doesn't count.
const EMPTY = new Set("tool tools app apps service services software online system platform website business best near india indian free with from your this that market size".split(" "));
export const keysOf = (words: string) => { const all = words.toLowerCase().split(/\s+/).filter(w => w.length > 2), good = all.filter(w => !EMPTY.has(w)); return good.length ? good : all; };
// Only headlines with a size or a growth rate for this market.
export async function marketNews(words: string): Promise<News[]> {
  const keys = keysOf(words);
  return (await news(`${words} market size`)).filter(n => /market|industry/i.test(n.title) && /(\d.*(billion|million|crore|lakh|bn\b)|\d%)/i.test(n.title) && has(n.title, keys) >= Math.min(2, keys.length)).slice(0, 4);
}
