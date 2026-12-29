// Test one idea without the browser extension.
//   npm run scan "online yoga classes"
// Google suggestions need no key. The rest needs SERPAPI_KEY in .env.local (free key: 250 searches a month).
// One full scan uses 4 or 5 of those searches: up to 3 pages of ads, 1 Trends, 1 Google Search.
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { baseOf, evidenceFor, isRelevant } from "../../src/lib/engine.ts";

const AD_PAGES = 3; // 30 ads on each page
const PRICE = /(?:₹|\brs\.?|\binr)\s*([\d,]+)/gi;

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(45_000) });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error ?? `HTTP ${res.status}`);
  return data;
}

// SerpApi reports "nothing found" as an error message; for us that is a real answer of zero.
async function serp(params) {
  const url = "https://serpapi.com/search.json?" + new URLSearchParams({ ...params, api_key: process.env.SERPAPI_KEY });
  const data = await getJson(url);
  if (data.error && !/hasn't returned any results|no results/i.test(data.error)) throw new Error(data.error);
  return data;
}

export function toAd(ad) {
  const cards = ad.cards ?? [];
  const text = [ad.title, ad.body, ad.link_description, ...cards.flatMap(c => [c.title, c.body, c.link_description])].filter(Boolean).join(" ");
  return {
    id: String(ad.ad_archive_id), started: ad.start_date ?? "", advertiser: ad.page_name ?? "", link: ad.link ?? cards[0]?.link ?? "", text,
    prices: [...text.matchAll(PRICE)].map(m => Number(m[1].replaceAll(",", ""))).filter(Boolean),
  };
}

// Compares the last quarter of the period with the first quarter.
export function direction(values) {
  const n = Math.floor(values.length / 4);
  if (!n || !values.some(Boolean)) return "too few searches to say";
  const mean = list => list.reduce((a, b) => a + b, 0) / list.length;
  const before = mean(values.slice(0, n)), now = mean(values.slice(-n));
  if (!before) return "new, was near zero";
  const change = Math.round((now / before - 1) * 100);
  return `${change > 15 ? "rising" : change < -15 ? "falling" : "steady"} (${change > 0 ? "+" : ""}${change}%)`;
}

const checks = {
  async suggestions(q) {
    const data = await getJson("https://suggestqueries.google.com/complete/search?" + new URLSearchParams({ client: "firefox", hl: "en", gl: "in", q }));
    return data[1];
  },
  async facebook(q) {
    const ads = [];
    let token;
    for (let page = 0; page < AD_PAGES; page++) {
      const data = await serp({ engine: "meta_ad_library", q, country: "IN", ...(token && { next_page_token: token }) });
      ads.push(...(data.ads ?? []).map(toAd));
      token = data.serpapi_pagination?.next_page_token;
      if (!token) break;
    }
    const relevant = ads.filter(ad => isRelevant(ad, baseOf(q))); // same filter as the site
    const { score, sellers, lasting, oldest, price } = evidenceFor(relevant);
    return { ads: ads.length, "about this idea": relevant.length, sellers, "sellers past 60 days": lasting, "oldest ad (days)": oldest, "typical price": price, score };
  },
  async trends(q) {
    const data = await serp({ engine: "google_trends", q, geo: "IN", date: "today 12-m", data_type: "TIMESERIES" });
    return direction((data.interest_over_time?.timeline_data ?? []).map(point => point.values[0].extracted_value));
  },
  async google(q) {
    const data = await serp({ engine: "google", q, gl: "in", hl: "en", location: "India" });
    return { "paid ads": data.ads?.length ?? 0, "top sites": (data.organic_results ?? []).slice(0, 5).map(r => new URL(r.link).hostname) };
  },
};

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const q = process.argv.slice(2).join(" ").trim();
  if (!q) { console.error('Give an idea, for example: npm run scan "online yoga classes"'); process.exit(1); }
  const names = Object.keys(checks).filter(name => name === "suggestions" || process.env.SERPAPI_KEY);
  await Promise.all(names.map(async name => {
    const start = Date.now();
    try {
      const result = await checks[name](q);
      console.log(`\n${name}: OK in ${((Date.now() - start) / 1000).toFixed(1)}s`);
      console.dir(result, { depth: 4 });
    } catch (e) {
      process.exitCode = 1;
      console.log(`\n${name}: FAILED, ${e.message}`);
    }
  }));
  if (names.length === 1) console.log("\nFacebook ads, Trends and Google Search skipped: add SERPAPI_KEY=... to .env.local");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
