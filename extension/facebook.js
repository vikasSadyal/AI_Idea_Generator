// Facebook Ad Library: reading, saving and scoring. Used by both pages.
const FB = (() => {
const DAY = 86_400_000;

// ── Runs inside the Ad Library tab. Must be self-contained (no outside variables). ──
function readAdsFromPage() {
  const text = document.body.innerText || "";
  const total = (text.match(/~?\s*([\d,]+)\s+results?\b/i) || [])[1] || "";
  const keyword = new URL(location.href).searchParams.get("q") || "";
  const chunks = text.split("Library ID:").slice(1);
  const ads = [];
  for (const chunk of chunks) {
    const id = (chunk.match(/^\s*(\d+)/) || [])[1];
    if (!id) continue;
    const started = (chunk.match(/Started running on\s+(\d{1,2}\s+\w{3,9}\s+\d{4})/) || [])[1] || "";
    const copies = Number((chunk.match(/(\d+)\s+ads use this creative/) || [])[1] || 0);
    const multipleVersions = /This ad has multiple versions/.test(chunk);
    const lines = chunk.split("\n").map(l => l.trim()).filter(Boolean);
    // The next ad's status line ends this chunk.
    while (lines.length && /^(Active|Inactive)$/.test(lines[lines.length - 1])) lines.pop();
    const sponsored = lines.indexOf("Sponsored");
    const advertiser = sponsored > 0 ? lines[sponsored - 1] : "";
    const body = (sponsored >= 0 ? lines.slice(sponsored + 1) : lines)
      .filter(l => !/^\d+:\d{2}\s*\/\s*\d+:\d{2}$/.test(l))               // video timers
      .filter(l => !/^(System status|Ad Library API|About ads and data use)/.test(l));
    const link = body.find(l => /^(https?:\/\/)?[A-Z0-9-]+(\.[A-Z0-9-]+)+(\/\S*)?$/i.test(l) && l === l.toUpperCase()) || "";
    const adText = body.join(" ").replace(/\s+/g, " ").slice(0, 600);
    const prices = [...adText.matchAll(/(?:₹|Rs\.?|INR)\s?([\d,]{2,7})|\b([\d,]{2,7})\s?\/-/gi)]
      .map(m => Number((m[1] || m[2]).replace(/,/g, "")))
      .filter(n => n >= 9 && n <= 200000);
    ads.push({ id, started, copies, multipleVersions, advertiser, link: link.toLowerCase(), text: adText, prices: [...new Set(prices)] });
  }
  // A login wall or security check shows no ads and no result count.
  const empty = !ads.length && /No ads match/i.test(text);
  const blocked = !ads.length && !total && !empty && /log in|login|checkpoint|confirm you|security check|try again later/i.test(text.slice(0, 3000));
  const country = new URL(location.href).searchParams.get("country") || "";
  return { keyword, country, total, ads, empty, blocked, language: document.documentElement.lang };
}

// ── Storage ──
async function load() {
  const { runs = {} } = await chrome.storage.local.get("runs");
  return runs;
}
// India keeps the plain keyword as its key, as in older saved data; other countries are kept apart.
const keyFor = (keyword, country) => (!country || country === "IN" ? keyword : `${keyword}|${country}`);
async function saveRun(result, mode) {
  const runs = await load();
  const keyword = result.keyword.trim().toLowerCase() || "(no keyword)";
  const key = keyFor(keyword, result.country);
  const old = runs[key]?.ads || [];
  const byId = new Map(old.map(ad => [ad.id, ad]));
  for (const ad of result.ads) byId.set(ad.id, ad);
  // A deep check stays "deep" even if a later quick scan adds to it.
  const keptMode = runs[key]?.mode === "deep" ? "deep" : mode;
  runs[key] = { keyword, country: result.country || "IN", mode: keptMode, total: result.total || runs[key]?.total || "", checkedAt: new Date().toISOString(), ads: [...byId.values()] };
  await chrome.storage.local.set({ runs });
  return runs[key];
}

// ── Summary and score ──
function daysRunning(started) {
  const t = Date.parse(started);
  return Number.isNaN(t) ? null : Math.max(0, Math.floor((Date.now() - t) / DAY));
}
function summarise(run) {
  const ads = run.ads;
  const days = ads.map(ad => daysRunning(ad.started)).filter(d => d !== null);
  const perAdvertiser = new Map();
  for (const ad of ads) if (ad.advertiser) perAdvertiser.set(ad.advertiser, (perAdvertiser.get(ad.advertiser) || 0) + Math.max(1, ad.copies || 1));
  const prices = ads.flatMap(ad => ad.prices).sort((a, b) => a - b);
  const median = prices.length ? prices[Math.floor(prices.length / 2)] : null;
  const top = [...perAdvertiser].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const totalNum = Number(String(run.total).replace(/,/g, "")) || 0;
  const over60 = days.filter(d => d >= 60).length;
  const over180 = days.filter(d => d >= 180).length;
  const bigAdvertisers = [...perAdvertiser.values()].filter(n => n >= 3).length;
  // Share of read ads that are long-running, so a deep check (more ads read) doesn't win on volume alone.
  const longShare = ads.length ? (over60 + over180) / ads.length : 0;
  const score = Math.round(Math.log10(totalNum + 1) * 10 + longShare * 40 + Math.min(bigAdvertisers, 5) * 4 + (prices.length ? 8 : 0));
  return {
    keyword: run.keyword, country: run.country || "IN", mode: run.mode || "deep", score,
    total: run.total, saved: ads.length, advertisers: perAdvertiser.size,
    over60, over180, oldest: days.length ? Math.max(...days) : "", bigAdvertisers,
    prices: prices.length ? `₹${prices[0]}–₹${prices[prices.length - 1]} (median ₹${median}, ${prices.length} seen)` : "",
    top: top.map(([name, n]) => `${name} (${n})`).join("; "),
    checkedAt: run.checkedAt,
  };
}
function searchUrl(keyword, country) {
  const u = new URL("https://www.facebook.com/ads/library/");
  u.search = new URLSearchParams({ active_status: "active", ad_type: "all", country, q: keyword, search_type: "keyword_unordered", media_type: "all" }).toString();
  return u.href;
}

return { readAdsFromPage, load, saveRun, keyFor, daysRunning, summarise, searchUrl };
})();
