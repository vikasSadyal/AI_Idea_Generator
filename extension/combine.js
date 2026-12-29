// Joins Google Search, Trends and Facebook data per keyword, and works out who the competitors are.

// Big general sites rank for everything, so they are not counted as competitors.
const GENERAL_SITES = /(^|\.)(google|youtube|facebook|instagram|fb|whatsapp|wa|reddit|quora|wikipedia|linkedin|twitter|x|pinterest|medium|github|play|apps|apple|microsoft|amazon|flipkart|g2|capterra|getapp|softwareadvice|softwaresuggest|techjockey|trustpilot|trustradius|producthunt|forbes|pcmag|techradar|bit|linktr)\.(com|org|in|me|ly|ee|co\.in|co\.uk|net|be)$/i;
const isCompetitor = domain => Boolean(domain) && !GENERAL_SITES.test(domain);
const cleanDomain = link => (link || "").toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];

// 0-100. Rewards signs that money is being spent; it does not judge how hard the competition is.
function combinedScore(item, run) {
  const s = item.search, t = trendSummary(item.trend), f = run && FB.summarise(run);
  let score = 0;
  if (s) score += Math.min(5, s.ads.length || (s.sponsoredSeen ? 1 : 0)) * 6;       // up to 30: Google ads
  if (f) score += Math.min(10, f.advertisers) * 2 + Math.min(5, f.over60) * 3;        // up to 35: Facebook advertisers, long-running ads
  if (t.status === "OK") score += 10 + (t.yearChange >= 20 ? 15 : t.yearChange > 0 ? 8 : 0); // up to 25: Trends
  if (s?.prices.length || f?.prices) score += 10;                                      // 10: prices are shown
  return score;
}

function findCompetitors(items, runs) {
  const found = new Map();
  const add = (name, where, keyword) => {
    const key = name.toLowerCase();
    if (!found.has(key)) found.set(key, { name, googleAds: new Set(), googleResults: new Set(), facebookAds: new Set(), keywords: new Set() });
    const c = found.get(key);
    c[where].add(keyword);
    c.keywords.add(keyword);
  };
  for (const item of items) {
    for (const ad of item.search?.ads || []) if (isCompetitor(ad.domain)) add(ad.domain, "googleAds", item.keyword);
    for (const r of item.search?.results || []) if (isCompetitor(r.domain)) add(r.domain, "googleResults", item.keyword);
  }
  for (const run of runs) for (const ad of run.ads) {
    const domain = cleanDomain(ad.link);
    const name = isCompetitor(domain) ? domain : ad.advertiser;
    if (name) add(name, "facebookAds", run.keyword);
  }
  return [...found.values()].map(c => ({
    competitor: c.name, keywords: c.keywords.size, googleAds: c.googleAds.size, googleResults: c.googleResults.size, facebookAds: c.facebookAds.size,
    seenFor: [...c.keywords].join("; "),
  })).sort((a, b) => b.keywords - a.keywords || (b.googleAds + b.facebookAds) - (a.googleAds + a.facebookAds));
}
