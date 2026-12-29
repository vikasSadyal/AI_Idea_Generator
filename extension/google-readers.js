// These functions run inside the Google tab, so each must be self-contained (no outside variables).

// Reads the hidden data table behind the "Interest over time" chart, plus rising related queries.
function readTrendsPage() {
  const clean = s => (s || "").replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "").replace(/\s+/g, " ").trim();
  const text = document.body.innerText || "";
  const blocked = /error 429|too many requests|unusual traffic/i.test(document.title + " " + (globalThis.ownTitle || "") + " " + text.slice(0, 1500));
  let points = [];
  for (const table of document.querySelectorAll("table")) {
    const rows = [...table.rows].map(r => [...r.cells].map(c => clean(c.textContent)))
      .filter(r => r.length >= 2 && /\b(19|20)\d{2}\b/.test(r[0]) && r.slice(1).every(v => /^<?\s*\d+$/.test(v)));
    if (rows.length >= 20) {
      points = rows.map(r => ({ date: r[0], values: r.slice(1).map(v => (v.startsWith("<") ? 0.5 : Number(v))) }));
      break;
    }
  }
  // One "Related queries" list per keyword on the page, in the same order as the keywords.
  const pattern = /(?:^|\n)\s*\d+\s*\n([^\n]+?)\s*(?:\n\s*)*(Breakout|\+[\d,]+%)/g;
  const rising = text.split(/(?:^|\n)\s*Related queries\s*(?=\n|$)/).slice(1)
    .map(part => [...part.matchAll(pattern)].map(m => ({ query: clean(m[1]), change: m[2] })));
  const noData = !points.length && /doesn.t have enough data/i.test(text);
  const failed = !points.length && /something went wrong/i.test(text);
  // What the page looked like, to say why nothing could be read.
  const seen = `${location.pathname}, "${clean(text).slice(0, 90)}"`;
  return { blocked, noData, failed, points, rising, seen };
}

// Reads ads, normal results, questions and related searches from a Google results page.
function readSearchPage() {
  const clean = s => (s || "").replace(/\s+/g, " ").trim();
  const host = url => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };
  const text = document.body.innerText || "";
  const blocked = location.pathname.startsWith("/sorry") || /unusual traffic from your computer/i.test(text);
  const pricesIn = s => [...new Set((s.match(/(?:₹|\$|€|£|Rs\.?\s|INR\s)\s?\d[\d,]*(?:\.\d{1,2})?/g) || []).map(clean))];

  const ads = [];
  for (const box of document.querySelectorAll("[data-text-ad]")) {
    const link = [...box.querySelectorAll("a[href]")].find(a => /^https?:/.test(a.href));
    const pcu = box.querySelector("[data-pcu]")?.getAttribute("data-pcu")?.split(",")[0];
    const body = clean(box.innerText).slice(0, 500);
    ads.push({ domain: host(pcu || link?.href || ""), title: clean(box.querySelector('[role="heading"], h3')?.innerText), text: body, prices: pricesIn(body) });
  }
  const results = [];
  const seen = new Set();
  for (const h3 of document.querySelectorAll("#search a h3, #rso a h3")) {
    const a = h3.closest("a");
    if (!a || h3.closest("[data-text-ad]") || !/^https?:/.test(a.href) || seen.has(a.href)) continue;
    seen.add(a.href);
    // The widest box that holds only this result. Its longest line is the description.
    const title = clean(h3.innerText || h3.textContent);
    let box = a;
    while (box.parentElement && box.parentElement.id !== "rso" && box.parentElement.querySelectorAll("h3").length === 1) box = box.parentElement;
    const about = (box.innerText || "").split("\n").map(clean).filter(l => l !== title && !/^https?:|›/.test(l)).sort((x, y) => y.length - x.length)[0] || "";
    results.push({ title, domain: host(a.href), url: a.href, about: about.length > 25 ? about.slice(0, 220) : "" });
  }
  const questions = [...new Set([...document.querySelectorAll(".related-question-pair[data-q], [jsname] [data-q]")].map(e => clean(e.getAttribute("data-q"))).filter(Boolean))];
  const related = [...new Set([...document.querySelectorAll('#botstuff a[href*="/search?"]')].map(a => clean(a.innerText)).filter(t => t.length > 3 && !/^(next|previous|more results)$/i.test(t)))].slice(0, 12);
  return {
    blocked, ads, results: results.slice(0, 10), questions, related,
    sponsoredSeen: /(^|\n)\s*Sponsored( results?)?\s*(\n|$)/i.test(text),
    prices: pricesIn(text).slice(0, 30),
    ready: results.length > 0 || /did not match any documents/i.test(text),
  };
}

// ── Used in the extension page ──
function trendSummary(trend) {
  if (!trend) return { status: "" };
  if (trend.noData) return { status: "Too few searches" };
  const v = trend.values || [];
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  const change = (now, before) => (before > 0 ? Math.round((now / before - 1) * 100) : null);
  // Shown next to much bigger keywords, small ones round to 0-1 and their growth is meaningless.
  if (trend.group > 1 && avg(v) < 2) return { status: "Tiny next to its group", average: Math.round(avg(v) * 10) / 10 };
  const out = { status: "OK", average: Math.round(avg(v) * 10) / 10, latest: v.at(-1), yearChange: null, quarterChange: null };
  if (v.length >= 104) {
    out.yearChange = change(avg(v.slice(-52)), avg(v.slice(-104, -52)));
    out.quarterChange = change(avg(v.slice(-13)), avg(v.slice(-65, -52)));
  }
  return out;
}
