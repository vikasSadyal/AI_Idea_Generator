// Shared by all pages: the menu, the Send to website button that choose what to run, and the dropdown that fills in keywords.
(() => {
  const isGoogle = location.pathname.endsWith("google.html");
  const isIdeas = location.pathname.endsWith("ideas.html");
  const TABS = [
    ["Research"],
    ["all", "google.html#all", "Everything together"],
    ["facebook", "app.html", "Facebook ads"],
    ["both", "google.html#both", "Search + Trends"],
    ["search", "google.html#search", "Google Search"],
    ["trends", "google.html#trends", "Google Trends"],
    ["Decide"],
    ["ideas", "ideas.html", "Ideas"],
    ["site", `${SITE}/app`, "My dashboard"],
  ];
  const ICONS = {
    "all": "m12 3 9 5-9 5-9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5",
    "facebook": "M4 10v4h3l9 5V5L7 10zM19 9c1.5 1.5 1.5 4.5 0 6M8 14.5 9.5 20",
    "both": "M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0zM3 12h18M12 3c5 5.5 5 12.5 0 18-5-5.5-5-12.5 0-18z",
    "search": "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4.5 4.5",
    "trends": "m3 17 6-6 4 4 8-8M15 7h6v6",
    "ideas": "M9 18h6M10 21h4M8.5 15A6.5 6.5 0 1 1 15.5 15c-.6.5-.5 1.5-.5 3H9c0-1.5.1-2.5-.5-3z",
    "site": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"
  };
  const nav = document.getElementById("tabs");
  const box = document.getElementById("keywords");
  const picker = document.getElementById("fill");
  const SETTINGS_KEY = { mine: isGoogle ? "googleSettings" : "settings", other: isGoogle ? "settings" : "googleSettings" };

  function showTab() {
    const hash = location.hash.slice(1);
    const current = isIdeas ? "ideas" : !isGoogle ? "facebook" : ["both", "search", "trends"].includes(hash) ? hash : "all";
    nav.innerHTML = `<a class="brand" href="${SITE}" target="_blank"><img src="icons/128.png" alt="" width="40" height="40"><strong>AI Idea Generator</strong></a>` + TABS.map(([id, href, name]) => (href
      ? `<a href="${href}" ${id === "site" ? 'target="_blank"' : ""} ${id === current ? 'class="on" aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[id]}"/></svg>${name}</a>`
      : `<span>${id}</span>`)).join("");
    document.body.dataset.tab = current;
    if (isGoogle) document.getElementById("heading").textContent = TABS.find(t => t[0] === current)[2];
    // On the Google page, show only the Run button for the chosen tab.
    if (isGoogle) for (const id of ["all", "both", "search", "trends"]) document.getElementById(id).hidden = id !== current;
  }
  window.addEventListener("hashchange", showTab);
  showTab();

  // Opens the website, which then asks bridge.js for everything saved here.
  document.getElementById("toSite").addEventListener("click", async () => {
    const { runs = {} } = await chrome.storage.local.get("runs");
    if (!Object.keys(runs).length) { document.getElementById("status").textContent = "Nothing to send yet. Scan some Facebook ads first."; return; }
    chrome.tabs.create({ url: `${SITE}/app/research#from-extension` });
  });

  if (isIdeas) return; // nothing to run or fill in there

  // Leaving the page ends a run, so ask first.
  window.addEventListener("beforeunload", event => { if (running) event.preventDefault(); });

  async function remember() {
    const { [SETTINGS_KEY.mine]: old = {} } = await chrome.storage.local.get(SETTINGS_KEY.mine);
    await chrome.storage.local.set({ [SETTINGS_KEY.mine]: { ...old, keywords: box.value } });
  }
  box.addEventListener("change", remember);

  picker.querySelector('[value="other"]').textContent = isGoogle ? "Same keywords as the Facebook tab" : "Same keywords as the Google tabs";
  picker.addEventListener("change", async () => {
    const lists = { paid: DEFAULT_GOOGLE_KEYWORDS, india: DEFAULT_KEYWORDS };
    let text = lists[picker.value];
    if (picker.value === "other") {
      const saved = (await chrome.storage.local.get(SETTINGS_KEY.other))[SETTINGS_KEY.other];
      text = saved?.keywords || (isGoogle ? DEFAULT_KEYWORDS : DEFAULT_GOOGLE_KEYWORDS);
      text = text.split(/[\n,]+/).map(k => k.trim()).filter(Boolean).join("\n");
    }
    picker.value = "";
    if (!text) return;
    box.value = text;
    box.dispatchEvent(new Event("input"));
    await remember();
  });
})();
