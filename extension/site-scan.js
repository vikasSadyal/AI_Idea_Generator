// One idea, started from the AI Idea Generator website (google.html?scan=words&site=tabId). "all" holds every keyword for it, one per line.
// Uses the same page readers as a normal run, but sends results to the website instead of saving them here.
(async () => {
  const params = new URLSearchParams(location.search);
  const words = params.get("scan");
  if (!words) return;
  const GEO = "IN";
  document.getElementById("heading").textContent = "Checking your idea";
  document.title = "Scanning your idea";

  await chrome.storage.local.get("googleSettings"); // google.js fills in saved settings first
  const list = [...new Set((params.get("all") || words).split("\n"))];
  $("keywords").value = list.join("\n");
  $("anchor").value = "";
  countKeywords();
  for (const id of BUTTONS) $(id).disabled = true;
  status(`Checking "${words}"${list.length > 1 ? ` and ${list.length - 1} more keywords` : ""} for the AI Idea Generator website. This tab closes by itself.`);

  let connected = true;
  const port = chrome.tabs.connect(Number(params.get("site")));
  port.onDisconnect.addListener(() => { connected = running = false; }); // the website tab was closed
  port.onMessage.addListener(message => { // "Finish without it" gives up only what is waiting for the user
    if (message.type !== "stop") return;
    const waiting = Object.keys(LANES).filter(kind => $(`${kind}Status`).classList.contains("alert"));
    if (waiting.length) waiting.forEach(kind => skipped.add(kind)); else running = false;
  });
  const send = message => { if (connected) port.postMessage(message); };

  const RESULT = {
    facebook: (r, _, keyword) => ({ facebook: { keyword, country: GEO, total: r.facebook.total, ads: r.facebook.ads } }),
    trend: (r, n) => ({ trend: SHARE.trend(r.parts[n].trend) }),
    search: r => ({ search: SHARE.search(r.parts[0].search) }),
  };

  const searches = []; // what Google showed, to know whose prices to read
  // Reads one kind of page for every keyword, and sends each result as soon as it is there.
  async function check(kind) {
    const { name, read } = LANES[kind];
    const say = text => { $(`${kind}Status`).textContent = `${name}: ${text}`; send({ type: "status", kind, text }); };
    const pages = chunk(list, kind === "trend" ? 5 : 1);
    let got = 0, tried = 0, failedInARow = 0, problem = "";
    for (const [i, keywords] of pages.entries()) {
      if (!running) break;
      tried += keywords.length;
      const at = list.length > 1 ? `${tried} of ${list.length}, "${keywords.join(", ")}", ` : "";
      try {
        say(`${at}reading…`);
        let result = await read(keywords, GEO);
        while (result.blocked && await waitForUser(kind, say)) {
          say(`${at}continuing…`);
          await sleep(3000);
          result = await read(keywords, GEO);
        }
        if (result.blocked) { problem ||= "stopped"; break; }
        if (result.error) throw new Error(result.error);
        keywords.forEach((keyword, n) => send({ type: "part", words: keyword, list: list.length, ...RESULT[kind](result, n, keyword) }));
        if (kind === "search") searches.push(result.parts[0].search);
        got += keywords.length;
        failedInARow = 0;
      } catch (error) {
        const closed = /no tab|no window/i.test(error.message);
        problem = closed ? "its tab was closed" : error.message;
        if (closed || ++failedInARow >= (got ? 3 : 2)) break; // nothing at all came from this place, so don't keep the person waiting
      }
      if (i < pages.length - 1) await waitBetween(kind, () => say(`${tried} of ${list.length} done, the next one starts soon`));
    }
    if (got) send({ type: "done", kind });
    say(got === list.length ? "done" : got ? `done, ${got} of ${list.length} keywords read` : `not read (${problem || "stopped"})`);
    return got ? null : name;
  }

  running = true;
  const missing = (await Promise.all([check("facebook"), check("search").then(async failed => { if (searches.length && running) await checkPrices(searches, send).catch(() => {}); return failed; }), check("trend")])).filter(Boolean);
  running = false;
  send({ type: "end", missing });
  await finish();
})();

async function finish() {
  await Promise.all(Object.values(workTabs).filter(Boolean).map(id => chrome.tabs.remove(id).catch(() => {})));
  await sleep(500); // let the last message arrive
  window.close();
  chrome.tabs.getCurrent().then(tab => tab && chrome.tabs.remove(tab.id));
}

// A list of keywords, started from the website (google.html?list=1&site=tabId). Saved here, and the website fetches it at the end.
(async () => {
  const params = new URLSearchParams(location.search);
  if (!params.has("list")) return;
  document.title = "Scanning your keywords";
  const { list } = await chrome.storage.session.get("list");
  await chrome.storage.local.get("googleSettings"); // google.js fills in saved settings first
  $("keywords").value = (list?.words || []).join("\n");
  $("country").value = "IN";
  $("anchor").value = "";
  $("group").checked = true;
  $("skip").checked = !list?.again;
  countKeywords();
  $("heading").textContent = `Scanning ${listed().length} keywords`;

  // The website may reload or show another page meanwhile, so connect again each time. Closing its tab stops the scan.
  const site = Number(params.get("site")), kinds = Object.keys(LANES);
  let port = null, over = false;
  const tell = kind => { const text = $(`${kind}Status`).textContent; if (text) port?.postMessage({ type: "list-status", kind, text: text.replace(/^[^:]+: /, "") }); };
  async function connect() {
    if (over) return;
    try { await chrome.tabs.get(site); } catch { running = false; over = true; return; }
    const mine = port = chrome.tabs.connect(site, { name: "list" });
    mine.onMessage.addListener(message => { if (message.type === "stop") $("stop").click(); });
    mine.onDisconnect.addListener(() => { void chrome.runtime.lastError; if (port === mine) port = null; sleep(1500).then(connect); });
    kinds.forEach(tell);
  }
  await connect();
  for (const kind of kinds) new MutationObserver(() => tell(kind)).observe($(`${kind}Status`), { childList: true });

  await run(kinds);
  for (let i = 0; i < 20 && !port && !over; i++) await sleep(500);
  port?.postMessage({ type: "list-end", notes: kinds.map(kind => $(`${kind}Status`).textContent).filter(text => text && !/: done\.$/.test(text)) });
  over = true;
  await finish();
})();
