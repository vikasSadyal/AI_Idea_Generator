// Google Trends + Search research. Data lives in chrome.storage.local under "google",
// separate from the Facebook data ("runs").
const $ = id => document.getElementById(id);
const timer = new Worker("timer.js"), asleep = new Map();
timer.onmessage = ({ data: id }) => { asleep.get(id)?.(); asleep.delete(id); };
let naps = 0;
const sleep = ms => new Promise(resolve => { asleep.set(++naps, resolve); timer.postMessage([naps, ms]); });
const SETTINGS = ["keywords", "country", "searchMin", "searchMax", "anchor"];
const BUTTONS = ["all", "both", "search", "trends", "clear"];
let running = false;
const workTabs = {}; // one per kind: search, trend, facebook
const skipped = new Set(); // kinds the user chose to finish without

const status = text => { $("status").textContent = text; };
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const country = () => $("country").value.trim().toUpperCase();
const listed = () => [...new Set($("keywords").value.split(/[\n,]+/).map(k => k.trim().toLowerCase()).filter(Boolean))];
const countKeywords = () => { $("count").textContent = `(${listed().length})`; };

// ── Storage ──
const load = async () => (await chrome.storage.local.get("google")).google || {};
const keyOf = (keyword, geo) => `${keyword}|${geo}`;
// Search and Trends save at the same time, so writes queue up instead of overwriting each other.
let saving = Promise.resolve();
function save(keywords, geo, parts) {
  const write = async () => {
    const google = await load();
    keywords.forEach((keyword, i) => {
      const key = keyOf(keyword, geo);
      google[key] = { ...google[key], keyword, country: geo || "Worldwide", ...parts[i] };
    });
    await chrome.storage.local.set({ google });
  };
  const result = saving.then(write);
  saving = result.catch(() => {});
  return result;
}

// ── Work tabs: they open behind the tab you are using and never take the focus ──
// Opens the URL and returns the tab id once loaded. The tab is created on the URL itself:
// starting it on a blank page can cancel the first navigation.
async function open(kind, url) {
  if (workTabs[kind]) { try { await chrome.tabs.get(workTabs[kind]); } catch { workTabs[kind] = null; } }
  if (!workTabs[kind]) {
    const { id: tabId } = await chrome.tabs.create({ url, active: false });
    workTabs[kind] = tabId;
    await chrome.tabs.update(tabId, { autoDiscardable: false }); // Chrome must not unload it while it works
    for (let i = 0; i < 60; i++) {
      const tab = await chrome.tabs.get(tabId);
      if (tab.status === "complete" && /^https:/.test(tab.url || "")) break;
      if (/^https:/.test(tab.url || "")) await label(tabId);
      await sleep(500);
    }
    return tabId;
  }
  const tabId = workTabs[kind];
  await new Promise((resolve, reject) => {
    const done = () => { chrome.tabs.onUpdated.removeListener(listener); clearTimeout(timer); resolve(); };
    const listener = (id, info) => { if (id === tabId && info.status === "complete") done(); };
    const timer = setTimeout(done, 30_000);
    chrome.tabs.onUpdated.addListener(listener);
    chrome.tabs.update(tabId, { url }).catch(error => { reject(error); done(); });
  });
  return tabId;
}
// The tab says what it is doing. The page's own title is kept, because it can say that Google is limiting requests.
const DOING = { facebook: "Scanning: Facebook ads", search: "Scanning: Google Search", trend: "Scanning: Google Trends", prices: "Scanning: competitors' prices" };
async function label(tabId) {
  const kind = Object.keys(workTabs).find(k => workTabs[k] === tabId);
  if (kind) await chrome.scripting.executeScript({ target: { tabId }, injectImmediately: true, args: [DOING[kind]], func: text => {
    if (document.title !== text) { globalThis.ownTitle = document.title; document.title = text; }
  } }).catch(() => {}); // the page is still changing
}
// Trends often doesn't draw its chart in a hidden tab. Then that tab moves to a small window in the corner, without taking the focus.
async function showInCorner(tabId) {
  if ((await chrome.tabs.get(tabId)).active) return false;
  const size = { tabId, focused: false, width: 500, height: 400 };
  await chrome.windows.create({ ...size, left: Math.max(0, screen.availWidth - 500), top: Math.max(0, screen.availHeight - 400) }).catch(() => chrome.windows.create(size));
  return true;
}
const FB_LOGIN = /facebook\.com\/(login|checkpoint|two_step)/;
async function inTab(tabId, func) {
  const { url = "" } = await chrome.tabs.get(tabId);
  if (/^https:\/\/(consent|accounts)\.google\./.test(url) || FB_LOGIN.test(url)) return { blocked: true };
  const [{ result }] = await chrome.scripting.executeScript({ target: { tabId }, func });
  if (!result?.blocked) await label(tabId); // a page that needs the user keeps its own name
  return result;
}
async function readUntil(tabId, reader, ready, seconds) {
  const until = Date.now() + seconds * 1000;
  let result = await inTab(tabId, reader);
  while (running && !result.blocked && !ready(result) && Date.now() < until) {
    await sleep(400);
    result = await inTab(tabId, reader);
  }
  return result;
}

// ── One page. Each returns { blocked }, { error } or { parts }, one part per keyword. ──
async function doSearch([keyword], geo) {
  const u = new URL("https://www.google.com/search");
  u.search = new URLSearchParams({ q: keyword, hl: "en", ...(geo && { gl: geo.toLowerCase() }) }).toString();
  const tabId = await open("search", u.href);
  const r = await readUntil(tabId, readSearchPage, x => x.ready, 12);
  if (r.blocked) return { blocked: true };
  if (!r.ready) return { error: "couldn't read the search page" };
  const { blocked, ready, ...search } = r;
  return { parts: [{ search: { ...search, checkedAt: new Date().toISOString() } }] };
}
const anchorTerm = () => $("anchor").value.trim().toLowerCase().replace(/,/g, " ");
async function doTrends(keywords, geo) {
  const anchor = keywords.includes(anchorTerm()) ? "" : anchorTerm();
  const terms = anchor ? [anchor, ...keywords] : keywords;
  const u = new URL("https://trends.google.com/trends/explore");
  u.search = new URLSearchParams({ date: "today 5-y", q: terms.join(","), hl: "en-US", ...(geo && { geo }) }).toString();
  const tabId = await open("trend", u.href);
  const drawn = x => x.points.length || x.noData || x.failed;
  let r = await readUntil(tabId, readTrendsPage, drawn, 8);
  if (running && !r.blocked && !drawn(r)) { await showInCorner(tabId); r = await readUntil(tabId, readTrendsPage, drawn, 20); }
  // The page opened but Google didn't send the chart. One more try after a wait, the same as pressing reload.
  if (running && r.failed) {
    await sleep(15_000);
    if (running) { await open("trend", u.href); r = await readUntil(tabId, readTrendsPage, drawn, 20); }
  }
  const checkedAt = new Date().toISOString();
  if (r.blocked) return { blocked: true };
  if (r.noData) return { parts: keywords.map(() => ({ trend: { noData: true, checkedAt } })) };
  if (!r.points.length) return { error: r.failed ? "Google Trends opened, but Google didn't send the chart. It does this after many requests, so try again in an hour" : `Google Trends opened, but its chart didn't appear. The page showed: ${r.seen}` };
  if (r.points[0].values.length !== terms.length) return { error: "Trends showed a different number of keywords" };
  // Related queries only load once scrolled into view, so step down the page.
  await inTab(tabId, async () => {
    const step = Math.max(200, window.innerHeight * 0.7);
    for (let y = step, i = 0; i < 40 && y < document.body.scrollHeight + step; y += step, i++) {
      window.scrollTo(0, y);
      await new Promise(done => setTimeout(done, 150));
    }
    return {};
  });
  const later = await readUntil(tabId, readTrendsPage, x => x.rising.length === terms.length && x.rising.every(list => list.length), 3);
  if (later.points?.length) r = later;
  const rising = r.rising.length === terms.length ? r.rising : [];
  const offset = anchor ? 1 : 0;
  return { parts: keywords.map((_, i) => ({ trend: {
    anchor, group: terms.length, comparedWith: terms, dates: r.points.map(p => p.date), values: r.points.map(p => p.values[i + offset]),
    ...(anchor && { anchorValues: r.points.map(p => p.values[0]) }),
    rising: rising[i + offset] || [], checkedAt,
  } })) };
}

async function doFacebook([keyword], geo) {
  const tabId = await open("facebook", FB.searchUrl(keyword, geo || "ALL"));
  // The page says "Log in" before the ads appear, so only trust "blocked" once time is up.
  const reader = FB.readAdsFromPage;
  const wait = async seconds => {
    const until = Date.now() + seconds * 1000;
    let r;
    do {
      r = await inTab(tabId, reader);
      if (!r.ads || r.ads.length || r.empty || r.total === "0") break;
      await sleep(400);
    } while (running && Date.now() < until);
    return r;
  };
  let r = await wait(20); // a slow computer needs more than ten seconds
  // Nothing yet: the page may be waiting to be seen.
  if (running && !r.blocked && !r.ads.length && !r.empty && r.total !== "0") { await showInCorner(tabId); r = await wait(25); }
  if (r.blocked) return { blocked: true };
  if (!r.ads.length && !r.empty && r.total !== "0") return { error: r.language && !/^en/i.test(r.language) ? "Facebook isn't in English in this browser. Change its language to English" : r.total ? "Facebook found ads but didn't show them in time" : "Facebook's page didn't load in time" };
  return { facebook: { ...r, keyword, country: geo || "ALL" } };
}
const LANES = {
  search: { name: "Google Search", read: doSearch },
  trend: { name: "Google Trends", read: doTrends },
  facebook: { name: "Facebook Ads", read: doFacebook },
};

// Google or Facebook wants a check: show its window and wait for the user to deal with it. True once the page is clear.
async function waitForUser(kind, say) {
  const tabId = workTabs[kind];
  const reader = { search: readSearchPage, trend: readTrendsPage, facebook: FB.readAdsFromPage }[kind];
  const { windowId } = await chrome.tabs.get(tabId);
  const [before] = await chrome.tabs.query({ active: true, lastFocusedWindow: true }); // where the user was
  await chrome.tabs.update(tabId, { active: true });
  await chrome.windows.update(windowId, { focused: true, drawAttention: true });
  document.title = `⚠ ${kind === "facebook" ? "Facebook" : "Google"} needs you`;
  say(kind === "facebook"
    ? "PAUSED. Log in or finish the check in the Facebook tab. It continues by itself afterwards."
    : kind === "search"
    ? "PAUSED. Solve the CAPTCHA in the Google Search tab. It continues by itself afterwards."
    : "PAUSED. Google is limiting Trends. Solve the CAPTCHA if there is one; otherwise wait a few minutes and reload the Trends tab. It continues by itself once the page loads.");
  $(`${kind}Status`).classList.add("alert");
  try {
    while (running && !skipped.has(kind)) {
      await sleep(1500);
      const { url = "" } = await chrome.tabs.get(tabId); // throws if the user closed the window
      // After a login Facebook may go to its home page, which means the check is done.
      if (/^https:\/\/[\w.]*facebook\.com/.test(url) && !FB_LOGIN.test(url) && !url.includes("/ads/library")) return true;
      try { if (!(await inTab(tabId, reader)).blocked) return true; } catch { /* page is changing */ }
    }
    return false;
  } finally {
    $(`${kind}Status`).classList.remove("alert");
    // Finished: back to what the user was doing.
    if (before && before.id !== tabId) await chrome.tabs.update(before.id, { active: true }).then(tab => chrome.windows.update(tab.windowId, { focused: true })).catch(() => {});
    if (!document.querySelector(".status.alert")) document.title = "Scanning your idea";
  }
}

// The wait between two pages. Trends limits requests sooner than Search, so its wait is fixed. Facebook uses its quick-scan wait.
async function waitBetween(kind, say) {
  const min = kind === "search" ? Math.max(3, Number($("searchMin").value) || 4) : kind === "trend" ? 10 : 5;
  const max = kind === "search" ? Math.max(min, Number($("searchMax").value) || min) : kind === "trend" ? 15 : 10;
  const until = Date.now() + (min + Math.random() * (max - min)) * 1000;
  while (running && Date.now() < until) {
    say(Math.ceil((until - Date.now()) / 1000));
    await sleep(Math.min(500, Math.max(0, until - Date.now())));
  }
}

// Works through one kind of page. Search and Trends each run their own lane at the same time.
async function runLane(kind, pages, geo) {
  const { name, read: readPage } = LANES[kind];
  const say = text => { $(`${kind}Status`).textContent = `${name}: ${text}`; };
  const failures = [];
  let failedInARow = 0;
  let end = "";
  try {
    for (const [i, keywords] of pages.entries()) {
      if (!running) break;
      $(`${kind}Status`).style.setProperty("--p", i / pages.length);
      const label = `page ${i + 1}/${pages.length}, "${keywords.join(", ")}"`;
      say(`${label}, reading…`);
      const read = () => readPage(keywords, geo);
      let result = await read();
      while (result.blocked && await waitForUser(kind, say)) {
        say(`${label}, continuing…`);
        await sleep(3000);
        result = await read();
      }
      if (result.blocked) break; // Stop was pressed while waiting
      if (!running && result.error) break;
      if (result.error) {
        failures.push(`${keywords.join(", ")} (${result.error})`);
        if (++failedInARow >= 3) { end = `Stopped after 3 failures in a row: ${result.error}. Check that Google and Facebook open normally in this browser.`; break; }
      } else {
        failedInARow = 0;
        await (result.facebook ? FB.saveRun(result.facebook, "quick") : save(keywords, geo, result.parts));
        await render();
      }
      if (i < pages.length - 1) {
        await waitBetween(kind, seconds => say(`${label}: ${result.error || "saved"}. Next in ${seconds}s…`));
      }
    }
    if (!end) end = running ? "done." : "stopped. Everything read so far is saved.";
  } catch (error) {
    end = `stopped: ${error.message}. Everything read so far is saved.`;
  }
  if (end === "done.") $(`${kind}Status`).style.setProperty("--p", 1);
  if (failures.length) end += ` Not read: ${failures.join("; ")}.`;
  say(end);
}

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}
async function run(kinds) {
  const geo = country();
  if (geo && !/^[A-Z]{2}$/.test(geo)) { status("Country must be 2 letters, like IN or US, or blank."); return; }
  const saved = await load();
  const savedAds = await FB.load();
  const isSaved = (k, kind) => (kind === "facebook" ? savedAds[FB.keyFor(k, geo || "ALL")] : saved[keyOf(k, geo)]?.[kind]);
  const perTrendsPage = $("group").checked ? (anchorTerm() ? 4 : 5) : 1;
  const lanes = kinds.map(kind => {
    const left = listed().filter(k => !($("skip").checked && isSaved(k, kind)));
    return { kind, pages: chunk(left, kind === "trend" ? perTrendsPage : 1) };
  }).filter(lane => lane.pages.length);
  if (!lanes.length) { status("Nothing left to check. Untick \"Skip keywords already saved\" to check again."); return; }
  await saveSettings();
  running = true;
  for (const id of BUTTONS) $(id).disabled = true;
  $("stop").disabled = false;
  for (const kind of Object.keys(LANES)) $(`${kind}Status`).textContent = "";
  status("Running…");
  await Promise.all(lanes.map(lane => runLane(lane.kind, lane.pages, geo)));
  running = false;
  for (const id of BUTTONS) $(id).disabled = false;
  $("stop").disabled = true;
  status("Finished. See below, then press Send to website.");
}

// ── Table and downloads ──
function summarise(item, run) {
  const f = run && FB.summarise(run);
  const s = item.search, t = trendSummary(item.trend);
  const domains = list => [...new Set(list.map(x => x.domain).filter(Boolean))].join("; ");
  return {
    keyword: item.keyword, country: item.country, score: combinedScore(item, run),
    checked: [s && "Search", item.trend && "Trends", f && "Facebook"].filter(Boolean).join(" + "),
    ads: !s ? "" : s.ads.length || (s.sponsoredSeen ? "Yes, not counted" : 0),
    advertisers: s ? domains(s.ads) : "", prices: s ? s.prices.slice(0, 10).join("; ") : "",
    fbTotal: f ? f.total || 0 : "", fbAdvertisers: f ? f.advertisers : "", fbOver60: f ? f.over60 : "", fbTop: f ? f.top : "", fbPrices: f ? f.prices : "",
    results: s ? domains(s.results) : "", questions: s ? s.questions.join("; ") : "", related: s ? s.related.join("; ") : "",
    trendStatus: t.status, average: t.average ?? "", yearChange: t.yearChange ?? "", quarterChange: t.quarterChange ?? "",
    comparedWith: (item.trend?.comparedWith || []).join("; "),
    rising: (item.trend?.rising || []).map(r => `${r.query} (${r.change})`).join("; "),
    checkedAt: [item.trend?.checkedAt, s?.checkedAt, run?.checkedAt].filter(Boolean).sort().at(-1) || "",
  };
}
const showingAll = () => !["both", "search", "trends"].includes(location.hash.slice(1));
// Every saved keyword with its Facebook data attached. withFacebookOnly also lists keywords only checked on Facebook.
async function collect(withFacebookOnly) {
  const runs = await FB.load();
  const items = Object.values(await load());
  const used = new Set();
  const pairs = items.map(item => {
    const key = FB.keyFor(item.keyword, item.country === "Worldwide" ? "ALL" : item.country);
    used.add(key);
    return [item, runs[key]];
  });
  if (withFacebookOnly) for (const [key, run] of Object.entries(runs)) {
    if (!used.has(key)) pairs.push([{ keyword: run.keyword, country: run.country === "ALL" ? "Worldwide" : run.country || "IN" }, run]);
  }
  return {
    rows: pairs.map(([item, run]) => summarise(item, run)).sort((a, b) => b.score - a.score || (Number(b.yearChange) || 0) - (Number(a.yearChange) || 0)),
    competitors: findCompetitors(items, pairs.map(([, run]) => run).filter(Boolean)),
  };
}

async function render() {
  const pct = n => (n === "" ? "" : `${n > 0 ? "+" : ""}${n}%`);
  const { rows, competitors } = await collect(showingAll());
  const clip = text => `<div class="clip" title="${esc(text)}">${esc(text)}</div>`;
  const hot = yes => (yes ? "hot" : "");
  $("summary").innerHTML = rows.map((r, n) => `<tr>
    <td class="name">${esc(r.keyword)}</td><td>${esc(r.country)}</td><td class="num"><b class="pill ${n < 10 ? "top" : ""}">${r.score}</b></td><td>${esc(r.checked)}</td>
    <td class="num c-search">${esc(r.ads)}</td><td class="c-search">${clip(r.advertisers)}</td>
    <td class="num c-fb">${esc(r.fbTotal)}</td><td class="num c-fb">${r.fbAdvertisers}</td><td class="num c-fb ${hot(r.fbOver60 >= 5)}">${r.fbOver60}</td><td class="c-fb">${clip(r.fbTop)}</td>
    <td class="c-search">${clip([r.prices, r.fbPrices].filter(Boolean).join("; "))}</td><td class="c-search">${clip(r.results)}</td>
    <td class="c-trend">${esc(r.trendStatus)}</td><td class="c-trend">${clip(r.comparedWith)}</td><td class="num c-trend">${r.average}</td><td class="num c-trend ${hot(r.yearChange > 0)}">${pct(r.yearChange)}</td><td class="num c-trend ${hot(r.quarterChange > 0)}">${pct(r.quarterChange)}</td>
    <td class="c-trend">${clip(r.rising)}</td><td>${r.checkedAt ? esc(new Date(r.checkedAt).toLocaleString()) : ""}</td>
  </tr>`).join("") || `<tr><td colspan="19" class="empty">Nothing saved yet. Add keywords above, then press Run.</td></tr>`;
  $("n-keywords").textContent = rows.length;
  $("n-best").textContent = rows[0]?.score ?? 0;
  $("n-third").textContent = rows.reduce((sum, r) => sum + (Number(r.fbOver60) || 0), 0).toLocaleString("en-IN");
  $("n-fourth").textContent = competitors.length.toLocaleString("en-IN");
  $("competitors").innerHTML = competitors.slice(0, 100).map(c => `<tr>
    <td class="name">${esc(c.competitor)}</td><td class="num"><b class="pill">${c.keywords}</b></td><td class="num">${c.googleAds}</td><td class="num">${c.googleResults}</td><td class="num">${c.facebookAds}</td><td>${clip(c.seenFor)}</td>
  </tr>`).join("") || `<tr><td colspan="6" class="empty">Competitors appear here after your first run.</td></tr>`;
}
function download(name, content, type) {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([content], { type })), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");

$("exportAll").addEventListener("click", async () => {
  const { google = {}, runs = {}, ideas = {} } = await chrome.storage.local.get(["google", "runs", "ideas"]);
  if (!Object.keys(google).length && !Object.keys(runs).length) { status("Nothing saved yet."); return; }
  const { rows, competitors } = await collect(true);
  const data = { exportedAt: new Date().toISOString(), summary: rows, competitors, google: Object.values(google), facebookAds: Object.values(runs), ideas: Object.values(ideas) };
  download(`research-for-claude-${stamp()}.json`, JSON.stringify(data), "application/json");
});
// Brings back everything from a downloaded research file. What is already saved here stays as it is.
$("restore").addEventListener("click", () => $("restoreFile").click());
$("restoreFile").addEventListener("change", async event => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  let data;
  try {
    data = JSON.parse(await file.text());
    if (!Array.isArray(data.facebookAds) || !Array.isArray(data.google)) throw new Error();
  } catch { status("That isn't a research file. Press \"Download research file\" to make one."); return; }
  if (running) { status("Wait for the scan to finish first."); return; }
  const { google = {}, runs = {}, ideas = {} } = await chrome.storage.local.get(["google", "runs", "ideas"]);
  const list = (items, key) => Object.fromEntries((items || []).filter(item => item && key(item)).map(item => [key(item), item]));
  const before = Object.keys(google).length + Object.keys(runs).length;
  const next = {
    google: { ...list(data.google, g => g.keyword && keyOf(g.keyword, g.country === "Worldwide" ? "" : g.country)), ...google },
    runs: { ...list(data.facebookAds, r => r.keyword && Array.isArray(r.ads) && FB.keyFor(r.keyword, r.country)), ...runs },
    ideas: { ...list(data.ideas, i => i.id), ...ideas },
  };
  await chrome.storage.local.set(next);
  await render();
  status(`Added ${Object.keys(next.google).length + Object.keys(next.runs).length - before} saved searches from the file.`);
});
function downloadCsv(name, rows) {
  if (!rows.length) { status("Nothing saved yet."); return; }
  // A leading = + - @ in text from a web page would run as a formula in Excel.
  const cell = v => `"${(typeof v === "string" ? v.replace(/^[=+\-@]/, "'$&") : String(v)).replace(/"/g, '""')}"`;
  const lines = [Object.keys(rows[0]), ...rows.map(r => Object.values(r))].map(r => r.map(cell).join(","));
  download(`${name}-${stamp()}.csv`, "\ufeff" + lines.join("\r\n"), "text/csv;charset=utf-8");
}
$("exportCsv").addEventListener("click", async () => downloadCsv("keyword-research", (await collect(showingAll())).rows));
$("exportCompetitors").addEventListener("click", async () => downloadCsv("competitors", (await collect(showingAll())).competitors));
$("clear").addEventListener("click", async () => {
  if (!confirm("Delete all saved Google data? Facebook data is kept.")) return;
  await chrome.storage.local.remove("google");
  render();
});

async function saveSettings() {
  await chrome.storage.local.set({ googleSettings: Object.fromEntries(SETTINGS.map(id => [id, $(id).value])) });
}
$("all").addEventListener("click", () => run(["search", "trend", "facebook"]));
$("both").addEventListener("click", () => run(["search", "trend"]));
$("search").addEventListener("click", () => run(["search"]));
$("trends").addEventListener("click", () => run(["trend"]));
$("stop").addEventListener("click", () => { running = false; status("Stopping…"); });
$("keywords").addEventListener("input", countKeywords);

$("keywords").value = DEFAULT_GOOGLE_KEYWORDS;
chrome.storage.local.get("googleSettings").then(({ googleSettings = {} }) => {
  for (const id of SETTINGS) if (googleSettings[id] !== undefined) $(id).value = googleSettings[id];
  countKeywords();
});
render();
window.addEventListener("hashchange", render);
