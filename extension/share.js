// The AI Idea Generator website, and the shape in which research goes to it.
// The first address is the one the icon opens. When the site is live, move "https://aiideagenerator.in" to the front.
const SITES = ["http://localhost:3000", "https://aiideagenerator.in", "https://www.aiideagenerator.in"]; // also in manifest.json
const SITE = SITES[0];
const SHARE = {
  search: s => ({
    ads: s.ads.length > 0 || s.sponsoredSeen, sites: [...new Set(s.results.map(x => x.domain).filter(isCompetitor))].slice(0, 6),
    sellers: s.ads.filter(ad => ad.domain).slice(0, 6).map(ad => ({ site: ad.domain, title: ad.title || ad.text.slice(0, 100) })),
    results: s.results.slice(0, 10).map(({ title, url, about }) => ({ title, url, about })), questions: s.questions.slice(0, 8), related: s.related.slice(0, 8),
  }),
  trend: t => {
    const { status, yearChange } = trendSummary(t);
    // Two years of weeks as 24 months, so the site can draw them.
    const weeks = (t.values || []).slice(-104), points = status === "OK" && weeks.length === 104 ? Array.from({ length: 24 }, (_, k) => { const part = weeks.slice(Math.round(k * 104 / 24), Math.round((k + 1) * 104 / 24)); return Math.round(part.reduce((a, b) => a + b, 0) / part.length * 10) / 10; }) : undefined;
    return { status, points, yearChange: yearChange ?? null, rising: (t.rising || []).slice(0, 8).map(r => `${r.query} (${r.change})`) };
  },
  // Google's part of every saved keyword in India. A keyword that was tiny next to its group has no trend of its own to send.
  found: google => Object.values(google).filter(item => item.country === "IN").map(item => ({
    words: item.keyword, at: [item.search?.checkedAt, item.trend?.checkedAt].filter(Boolean).sort().at(-1),
    ...(item.search && { search: SHARE.search(item.search) }), ...(item.trend && !trendSummary(item.trend).status.startsWith("Tiny") && { trend: SHARE.trend(item.trend) }),
  })),
};
