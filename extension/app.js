// Ad Library Research: runs keywords in a Facebook Ad Library tab, reads the ads from the page
// text and keeps them in chrome.storage.local. Two passes:
//   Quick scan  - first page only, no scrolling, short waits: ranks a long keyword list.
//   Deep check  - scrolls to load many more ads, longer waits: for the keywords you tick.
// The loop lives in this page (not the service worker) so its timers keep running.

const $ = id => document.getElementById(id);
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let running = false;
let workTab = null;
const ticked = new Set();

// Reading, saving and scoring Facebook ads lives in facebook.js, shared with the Google page.
const { readAdsFromPage, load, saveRun, daysRunning, summarise, searchUrl } = FB;

async function rankedSummaries() {
  return Object.values(await load()).map(summarise).sort((a, b) => b.score - a.score);
}

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

async function render() {
  const rows = await rankedSummaries(), sum = name => rows.reduce((n, r) => n + r[name], 0).toLocaleString("en-IN");
  $("n-keywords").textContent = rows.length;
  $("n-best").textContent = rows[0]?.score ?? 0;
  $("n-third").textContent = sum("saved");
  $("n-fourth").textContent = sum("over60");
  if (!rows.length) { $("summary").innerHTML = `<tr><td colspan="14" class="empty">Nothing saved yet. Add keywords above, then press Quick scan.</td></tr>`; return; }
  $("summary").innerHTML = rows.map((s, n) => `<tr>
    <td><input type="checkbox" data-kw="${esc(s.keyword)}" ${ticked.has(s.keyword) ? "checked" : ""}></td>
    <td>${esc(s.keyword)}${s.country && s.country !== "IN" ? ` (${esc(s.country)})` : ""}</td><td class="num"><b class="pill ${n < 10 ? "top" : ""}">${s.score}</b></td><td>${s.mode === "deep" ? "Deep" : "Quick"}</td>
    <td class="num">${esc(s.total)}</td><td class="num">${s.saved}</td><td class="num">${s.advertisers}</td>
    <td class="num ${s.over60 >= 5 ? "hot" : ""}">${s.over60}</td><td class="num ${s.over180 >= 2 ? "hot" : ""}">${s.over180}</td><td class="num">${s.oldest}</td>
    <td class="num">${s.bigAdvertisers}</td><td><div class="clip" title="${esc(s.prices)}">${esc(s.prices)}</div></td><td><div class="clip" title="${esc(s.top)}">${esc(s.top)}</div></td><td>${esc(new Date(s.checkedAt).toLocaleString())}</td>
  </tr>`).join("");
  for (const box of $("summary").querySelectorAll("input[type=checkbox]")) {
    box.addEventListener("change", () => { box.checked ? ticked.add(box.dataset.kw) : ticked.delete(box.dataset.kw); });
  }
}

// ── CSV ──
const cell = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
function download(name, rows) {
  const blob = new Blob(["\ufeff" + rows.map(r => r.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");

$("exportSummary").addEventListener("click", async () => {
  const rows = await rankedSummaries();
  download(`ad-library-summary-${stamp()}.csv`, [
    ["keyword", "score", "scan", "results_shown", "ads_read", "advertisers", "running_60plus_days", "running_180plus_days", "oldest_days", "advertisers_with_3plus_ads", "prices_seen", "top_advertisers", "checked_at"],
    ...rows.map(s => [s.keyword, s.score, s.mode, s.total, s.saved, s.advertisers, s.over60, s.over180, s.oldest, s.bigAdvertisers, s.prices, s.top, s.checkedAt]),
  ]);
});
$("exportAds").addEventListener("click", async () => {
  const runs = Object.values(await load());
  download(`ad-library-ads-${stamp()}.csv`, [
    ["keyword", "scan", "library_id", "advertiser", "started", "days_running", "ads_using_creative", "multiple_versions", "prices", "link", "ad_text"],
    ...runs.flatMap(run => run.ads.map(ad => [run.keyword, run.mode || "deep", ad.id, ad.advertiser, ad.started, daysRunning(ad.started) ?? "", ad.copies || "", ad.multipleVersions ? "yes" : "", ad.prices.join(" "), ad.link, ad.text])),
  ]);
});
$("clear").addEventListener("click", async () => {
  if (!confirm("Delete all saved keywords and ads?")) return;
  await chrome.storage.local.remove("runs");
  ticked.clear();
  render();
});
$("tickTop").addEventListener("click", async () => {
  ticked.clear();
  for (const s of (await rankedSummaries()).filter(s => s.mode !== "deep").slice(0, 15)) ticked.add(s.keyword);
  render();
});

// ── Running in a Facebook tab ──
function waitForLoad(tabId) {
  return new Promise(resolve => {
    const done = () => { chrome.tabs.onUpdated.removeListener(listener); clearTimeout(timer); resolve(); };
    const listener = (id, info) => { if (id === tabId && info.status === "complete") done(); };
    const timer = setTimeout(done, 30_000);
    chrome.tabs.onUpdated.addListener(listener);
  });
}
async function inTab(tabId, func) {
  const [{ result }] = await chrome.scripting.executeScript({ target: { tabId }, func });
  return result;
}
// Opens the URL in the work tab and returns its id once loaded. A new tab is created on the URL
// itself: starting it on a blank page can cancel the first navigation.
async function openInWorkTab(url) {
  if (workTab) { try { await chrome.tabs.get(workTab); } catch { workTab = null; } }
  if (!workTab) {
    workTab = (await chrome.tabs.create({ url, active: false })).id;
    for (let i = 0; i < 60; i++) {
      const tab = await chrome.tabs.get(workTab);
      if (tab.status === "complete" && /^https:/.test(tab.url || "")) break;
      await sleep(500);
    }
    return workTab;
  }
  const loaded = waitForLoad(workTab);
  await chrome.tabs.update(workTab, { url });
  await loaded;
  return workTab;
}
const status = text => { $("status").textContent = text; };
const between = (minId, maxId, floor) => {
  const min = Math.max(floor, Number($(minId).value) || floor), max = Math.max(min, Number($(maxId).value) || min);
  return (min + Math.random() * (max - min)) * 1000;
};
// Waits for the first ads to appear (up to ~12s), instead of a fixed pause.
async function waitForAds(tabId) {
  for (let i = 0; i < 12 && running; i++) {
    const ready = await inTab(tabId, () => /Library ID:|0 results|No ads match/i.test(document.body.innerText || ""));
    if (ready) return;
    await sleep(1000);
  }
}

async function saveSettings() {
  const settings = {};
  for (const id of ["keywords", "country", "quickMin", "quickMax", "scrolls", "waitMin", "waitMax"]) settings[id] = $(id).value;
  await chrome.storage.local.set({ settings });
}

async function run(mode, keywords) {
  if (!keywords.length) { status(mode === "deep" ? "Tick some keywords in the table first." : "Add at least one keyword."); return; }
  const country = ($("country").value || "IN").toUpperCase();
  const scrolls = mode === "deep" ? Math.min(30, Math.max(1, Number($("scrolls").value) || 8)) : 0;
  await saveSettings();
  running = true;
  for (const id of ["quick", "deep"]) $(id).disabled = true;
  $("stop").disabled = false;
  let blockedInARow = 0;
  try {
    for (const [i, keyword] of keywords.entries()) {
      if (!running) break;
      const label = `${mode === "deep" ? "Deep" : "Quick"} ${i + 1}/${keywords.length}: "${keyword}"`;
      status(`${label}, opening…`);
      const tabId = await openInWorkTab(searchUrl(keyword, country));
      await waitForAds(tabId);
      for (let s = 0; s < scrolls && running; s++) {
        status(`${label}, loading more ads (${s + 1}/${scrolls})…`);
        await inTab(tabId, () => window.scrollTo(0, document.body.scrollHeight));
        await sleep(2500 + Math.random() * 1500);
      }
      const result = await inTab(tabId, readAdsFromPage);
      if (result.blocked) {
        blockedInARow++;
        if (blockedInARow >= 2) {
          status(`Facebook is asking for a login or a check. Open the Ad Library tab, sort it out, then start again. Stopped at "${keyword}".`);
          break;
        }
      } else blockedInARow = 0;
      const saved = await saveRun({ ...result, keyword }, mode);
      await render();
      if (i < keywords.length - 1 && running) {
        const until = Date.now() + (mode === "deep" ? between("waitMin", "waitMax", 10) : between("quickMin", "quickMax", 5));
        while (running && Date.now() < until) {
          status(`${label}: ${result.total || "?"} results, ${saved.ads.length} ads read. Next in ${Math.ceil((until - Date.now()) / 1000)}s…`);
          await sleep(1000);
        }
      }
    }
    if (running) status(`${mode === "deep" ? "Deep check" : "Quick scan"} done. Tick the best keywords for a Deep check, or download the CSVs.`);
    else if (!/Stopped at/.test($("status").textContent)) status("Stopped.");
  } catch (error) {
    status(`Stopped: ${error.message}`);
  } finally {
    running = false;
    for (const id of ["quick", "deep"]) $(id).disabled = false;
    $("stop").disabled = true;
  }
}

const listedKeywords = () => [...new Set($("keywords").value.split("\n").map(k => k.trim()).filter(Boolean))];
$("quick").addEventListener("click", () => run("quick", listedKeywords()));
$("deep").addEventListener("click", () => run("deep", [...ticked]));
$("stop").addEventListener("click", () => { running = false; status("Stopping…"); });
const countKeywords = () => { $("count").textContent = `(${listedKeywords().length})`; };
$("keywords").addEventListener("input", countKeywords);

// Manual mode: save what's on an Ad Library tab you're already looking at.
$("saveVisible").addEventListener("click", async () => {
  const tabs = await chrome.tabs.query({ url: "https://www.facebook.com/ads/library/*" });
  const tab = tabs.find(t => t.active) || tabs.find(t => t.id !== workTab) || tabs[0];
  if (!tab) { status("Open an Ad Library search in another tab first."); return; }
  const result = await inTab(tab.id, readAdsFromPage);
  const saved = await saveRun(result, "deep");
  status(`Saved ${result.ads.length} ads from "${result.keyword}" (${saved.ads.length} in total for it).`);
  render();
});

// Restore the last settings; start with the 100-keyword list when there's no list yet.
chrome.storage.local.get("settings").then(({ settings }) => {
  if (settings) for (const [id, value] of Object.entries(settings)) if ($(id) && value !== undefined) $(id).value = value;
  if (!settings?.keywords?.trim()) $("keywords").value = DEFAULT_KEYWORDS;
  countKeywords();
});
render();
