import { accountsOn, userId } from "@/lib/account";
import { hourLimit } from "@/lib/limit";
import { locked } from "@/lib/pay";
import { get, has, keysOf, marketNews, news, plain, safe, text } from "@/lib/news";
import type { App, Signals } from "@/lib/signals";

// Reads public facts for a few search words. Each service can fail alone: its part is then null, and the page says so.
const tooMany = hourLimit(30);
const fail = (error: string, status: number) => Response.json({ error }, { status });
type Raw = { trackId: number; trackName: string; trackViewUrl: string; averageUserRating?: number; userRatingCount?: number; formattedPrice?: string };
async function apps(words: string, keys: string[]): Promise<App[]> {
  if (!keys.length) return [];
  const { results = [] } = await (await get(`https://itunes.apple.com/search?country=in&entity=software&limit=20&term=${encodeURIComponent(keys.join(" "))}`)).json() as { results?: Raw[] };
  const best = results.filter(a => has(a.trackName, keys) && (a.userRatingCount ?? 0) >= 5 && a.trackViewUrl.startsWith("https://apps.apple.com/")).sort((a, b) => has(b.trackName, keys) - has(a.trackName, keys) || b.userRatingCount! - a.userRatingCount!).slice(0, 4);
  return Promise.all(best.map(async a => {
    type Entry = { "im:rating"?: { label: string }; title: { label: string }; content?: { label: string } };
    const found = await safe(get(`https://itunes.apple.com/in/rss/customerreviews/id=${Number(a.trackId)}/sortBy=mostRecent/json`).then(res => res.json() as Promise<{ feed?: { entry?: Entry | Entry[] } }>));
    const list = [found?.feed?.entry ?? []].flat().map(e => ({ stars: Number(e["im:rating"]?.label), said: text(e.content?.label, 170) })).filter(e => e.stars && e.said.length > 30);
    const pick = (yes: (n: number) => boolean) => list.filter(e => yes(e.stars)).slice(0, 2).map(e => e.said);
    return { name: text(a.trackName, 80), url: a.trackViewUrl, stars: Math.round((a.averageUserRating ?? 0) * 10) / 10, ratings: a.userRatingCount!, price: text(a.formattedPrice, 20) || "Not known", likes: pick(n => n >= 4), gripes: pick(n => n <= 2) };
  }));
}
async function launches(words: string): Promise<Signals["launches"]> {
  const d = await (await get(`https://hn.algolia.com/api/v1/search?tags=show_hn&hitsPerPage=3&query=${encodeURIComponent(words)}`)).json() as { nbHits: number; hits: { title: string; points: number; objectID: string }[] };
  return { count: d.nbHits, top: d.hits.map(h => ({ title: text(h.title, 140), url: `https://news.ycombinator.com/item?id=${encodeURIComponent(h.objectID)}`, points: h.points })) };
}
async function videos(words: string): Promise<Signals["videos"]> {
  const key = process.env.YOUTUBE_API_KEY?.trim();
  if (!key) return null;
  const d = await (await get(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&regionCode=IN&maxResults=3&q=${encodeURIComponent(words)}&key=${encodeURIComponent(key)}`)).json() as { pageInfo: { totalResults: number }; items: { id: { videoId: string }; snippet: { title: string } }[] };
  return { count: d.pageInfo.totalResults, top: d.items.map(v => ({ title: text(plain(v.snippet.title), 140), url: `https://www.youtube.com/watch?v=${encodeURIComponent(v.id.videoId)}` })) };
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) { try { if (new URL(origin).host !== request.headers.get("host")) return fail("Not allowed.", 403); } catch { return fail("Not allowed.", 403); } }
  if (Number(request.headers.get("content-length")) > 2000) return fail("That's too long.", 413);
  const words = text((await request.json().catch(() => null))?.words, 80), keys = keysOf(words);
  if (words.length < 2) return fail("Type an idea first.", 400);
  const user = await userId();
  if (accountsOn && !user) return fail("Log in first.", 401);
  if (await locked(user).catch(() => true)) return fail("This needs a plan.", 402);
  if (tooMany(request)) return fail("That's a lot of requests. Please try again in an hour.", 429);
  const [recent, size, found, shown, seen] = await Promise.all([safe(news(`${words} when:1y`)), safe(marketNews(words)), safe(apps(words, keys)), safe(launches(words)), safe(videos(words))]);
  return Response.json({
    at: new Date().toISOString(), words, news: recent?.filter(n => has(n.title, keys)).slice(0, 5) ?? null,
    market: size, apps: found, launches: shown, videos: seen,
  } satisfies Signals);
}
