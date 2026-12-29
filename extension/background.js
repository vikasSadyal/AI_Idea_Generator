importScripts("share.js"); // SITE

// Just added: a page of the website that is already open doesn't know it yet, so load it again and show it.
chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  if (reason !== "install") return;
  const open = await chrome.tabs.query({ url: SITES.map(site => `${site}/*`) });
  for (const tab of open) await chrome.tabs.reload(tab.id);
  const last = open.sort((a, b) => (b.lastAccessed ?? 0) - (a.lastAccessed ?? 0))[0];
  if (last) { await chrome.tabs.update(last.id, { active: true }); await chrome.windows.update(last.windowId, { focused: true }); }
});

// The icon only opens the website. Scans start from the buttons there.
chrome.action.onClicked.addListener(async () => {
  const [open] = await chrome.tabs.query({ url: SITES.map(site => `${site}/*`) });
  if (!open) { await chrome.tabs.create({ url: `${SITE}/app` }); return; }
  await chrome.tabs.update(open.id, { active: true });
  await chrome.windows.update(open.windowId, { focused: true });
});

// The website asks for a scan (through bridge.js): one idea, or a list of keywords. One at a time.
const PAGE = chrome.runtime.getURL("google.html");
const clean = words => (typeof words === "string" ? words.replace(/[\s,]+/g, " ").trim().toLowerCase() : "");
const fits = words => words.length >= 2 && words.length <= 80;
async function startScan(message, site) {
  const list = message.type === "list";
  const words = list ? [...new Set((Array.isArray(message.words) ? message.words : []).map(clean).filter(fits))].slice(0, 100) : clean(message.words);
  if (list ? !words.length : !fits(words)) return { error: "Use between 2 and 80 letters." };
  const all = list ? [] : [...new Set([words, ...(Array.isArray(message.more) ? message.more : []).map(clean).filter(fits)])].slice(0, 10); // an idea can have up to ten keywords
  const open = await chrome.tabs.query({ url: `${PAGE}*` });
  if (open.length) return { error: "Another scan is still running. Wait for it to finish, or close its tab." };
  if (list) await chrome.storage.session.set({ list: { words, again: message.again === true } });
  const tab = await chrome.tabs.create({ url: `${PAGE}?${new URLSearchParams({ ...(list ? { list: 1 } : { scan: words, ...(all.length > 1 && { all: all.join("\n") }) }), site: site.id })}#all`, active: false, windowId: site.windowId });
  await chrome.tabs.update(tab.id, { autoDiscardable: false }); // Chrome must not unload it while it works
  return {};
}
chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (!["scan", "list"].includes(message?.type) || !sender.tab) return;
  startScan(message, sender.tab).then(respond, error => respond({ error: error.message }));
  return true; // the answer comes later
});
