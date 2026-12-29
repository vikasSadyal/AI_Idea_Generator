import { baseOf, evidenceFor, withGoogle, isRelevant, type Ad, type Check, type Evidence, type KeywordFound, type Run } from "./engine";

// One idea is searched with up to ten keywords. This cleans the list, and joins what was found for all of them.
export const KEYWORDS_MOST = 10;
export type Read = { run?: Run; google?: NonNullable<Check["google"]>; trend?: NonNullable<Check["trend"]> };

const clean = (v: unknown) => (typeof v === "string" ? v.replace(/[^\p{L}\p{M}\p{N}\s&+#.'-]/gu, " ").replace(/\s+/g, " ").trim().toLowerCase() : "");
export const cleanKeywords = (list: unknown[]) => [...new Set(list.map(clean))].filter(k => k.length > 1 && k.length <= 60 && k.split(" ").length <= 6).slice(0, KEYWORDS_MOST);
// Used when AI can't answer. Only words that people really add to a search.
export const plainKeywords = (words: string) => cleanKeywords([words, ...["online", "service", "app", "price"].filter(x => !words.toLowerCase().split(" ").includes(x)).map(x => `${words} ${x}`)]);

// isRelevant leaves out words of two letters, but an ad about jobs isn't an ad about AI jobs.
const TINY: Record<string, RegExp> = Object.fromEntries(["ai", "ar", "vr", "3d", "2d", "tv", "hr", "pg"].map(w => [w, new RegExp(`(^|[^a-z0-9])${w === "ai" ? "(ai|a\\.i\\.|artificial intelligence)" : w}([^a-z0-9]|$)`, "i")]));
// Companies looking for staff aren't sellers, and the rupees in their ads are a salary. One clear sentence is enough, or two weaker signs.
const HIRES = /\b(is|are|we're|now|urgently|currently) hiring\b|\bhiring (now|alert|for)\b|\bjoin (our|the) (growing |dynamic |creative )?team\b|\blooking for (a |an )?(\w+ ){0,4}(individuals|candidates|designers?|developers?|executives?|managers?|engineers?|drivers?|workers?|staff) (to|for|with|who)\b|\bwalk-?in (interview|drive)|\b(send|share|drop|email) (us )?(your|ur) (cv|resume)\b|\bjob (requirements?|location|role|description)\s*:|भर्ती|वैकेंसी|रिक्त/i;
const HIRING_SIGNS = [/\bsalary\b|\bctc\b|\blpa\b|वेतन|सैलरी/i, /\bvacanc(y|ies)\b|\bopenings?\b/i, /\bqualifications?\b|योग्यता/i, /\byears? of (relevant )?experience\b|\bexperience\s*:|अनुभव/i, /\bfull[- ]time\b|\bpart[- ]time\b/i];
export const isHiring = (ad: Ad) => { const text = `${ad.advertiser} ${ad.text}`; return HIRES.test(text) || HIRING_SIGNS.filter(sign => sign.test(text)).length > 1; };
const RECRUITS = /\b(hiring|recruit(ing|er|ers|ment)?|staffing|manpower|vacanc(y|ies))\b/i; // for an idea about hiring, those ads do count
// "auto" in "auto apply" means by itself, not a car.
const CARS = /\bautomobiles?\b|\bautomotive\b|\bauto[- ](parts?|industry|sector|rickshaws?|compan(y|ies)|expo|loans?|dealers?)\b|\bcars?\b|ऑटोमोबाइल|ऑटो पार्ट्स/i;
export const about = (ad: Ad, words: string) => {
  const base = baseOf(words), text = `${ad.advertiser} ${ad.text}`;
  if (!isRelevant(ad, base) || !base.split(" ").every(w => !TINY[w] || TINY[w].test(text))) return false;
  if (!RECRUITS.test(base) && isHiring(ad)) return false;
  return !(/\bauto\b/.test(base) && !CARS.test(base) && !/\b(car|bike|rickshaw|garage|driver|driving|spare)/.test(base) && (CARS.test(text) || !/\bauto(?![a-z])|\bautomat/i.test(text)));
};

// The same thing found with several keywords is kept once. What more keywords agree on comes first, then what stood higher.
function merge<T>(lists: (T[] | undefined)[], keyOf: (x: T) => string, most: number): T[] {
  const seen = new Map<string, { x: T; times: number; best: number }>();
  for (const list of lists) (list ?? []).forEach((x, place) => {
    const key = keyOf(x).trim().toLowerCase(), old = seen.get(key);
    if (old) { old.times++; old.best = Math.min(old.best, place); } else seen.set(key, { x, times: 1, best: place });
  });
  return [...seen.values()].sort((a, b) => b.times - a.times || a.best - b.best).slice(0, most).map(s => s.x);
}

export function combine(list: string[], read: Record<string, Read>): { evidence?: Evidence; google?: Check["google"]; trend?: Check["trend"]; keywords: KeywordFound[] } {
  const all = list.map(words => ({ words, ...read[words] })), ads = new Map<string, Ad>();
  const keywords = all.map(({ words, run, google, trend }): KeywordFound => {
    const own = run?.ads.filter(ad => about(ad, words));
    for (const ad of own ?? []) ads.set(ad.id || `${ad.advertiser} ${ad.text}`, ad);
    const e = own && evidenceFor(own);
    return {
      words, sellers: e?.sellers ?? null, lasting: e?.lasting ?? null, total: run?.total || (run ? "0" : null),
      paid: google ? google.ads : null, sites: google ? google.results?.length ?? 0 : null, trend: trend?.status ?? null, change: trend?.yearChange ?? null,
    };
  });
  const runs = all.filter(k => k.run).length, pages = all.flatMap(k => k.google ?? []), trends = all.flatMap(({ words, trend }) => (trend ? [{ ...trend, words }] : []));
  const same = (x: string) => x, notSearched = (x: string) => !list.includes(x.trim().toLowerCase());
  // Growth of the first keyword that has any. Numbers of different keywords can't be added up, because Google Trends has no counts.
  const main = trends.find(t => t.status === "OK" && t.yearChange != null) ?? trends.find(t => t.status === "OK") ?? trends[0];
  const google = pages.length ? {
      ads: pages.some(p => p.ads), sites: merge(pages.map(p => p.sites), same, 8), sellers: merge(pages.map(p => p.sellers), s => s.site, 8), results: merge(pages.map(p => p.results), r => r.url, 12),
      questions: merge(pages.map(p => p.questions), same, 12).filter(notSearched), related: merge(pages.map(p => p.related), same, 12).filter(notSearched),
  } : undefined;
  return {
    keywords,
    ...(runs && { evidence: withGoogle(evidenceFor([...ads.values()], true, runs), { google, keywords }) }),
    ...(google && { google }),
    ...(main && { trend: { ...main, rising: merge(trends.map(t => t.rising), same, 10) } }),
  };
}
