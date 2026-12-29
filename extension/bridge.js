// Runs on the AI Idea Generator website only. Passes scan requests in, and results and saved research back out.
(() => {
  let scan = null; // the open connection to the scan page
  const reply = message => window.postMessage({ from: "ideacheck-extension", ...message }, location.origin);
  const ready = () => reply({ type: "ready", version: chrome.runtime.getManifest().version });

  window.addEventListener("message", async event => {
    if (event.source !== window || event.origin !== location.origin || event.data?.to !== "ideacheck-extension") return;
    if (event.data.type === "ping") ready();
    if (event.data.type === "stop") scan?.postMessage({ type: "stop" });
    if (event.data.type === "give") { // all saved research, for the website's "Add your research" box
      try {
        const { runs = {}, google = {} } = await chrome.storage.local.get(["runs", "google"]);
        reply({ type: "research", runs: Object.values(runs), found: SHARE.found(google) });
      } catch { /* the extension was updated; the website says so when nothing comes back */ }
    }
    if (event.data.type === "scan" || event.data.type === "list") {
      const { type, words, more, again } = event.data, end = type === "list" ? "list-end" : "end";
      try {
        // Chrome sometimes fails to start the background part, and then no answer ever comes.
        const late = new Promise(done => setTimeout(done, 20_000, { error: "The extension didn't start. Open chrome://extensions, remove it and add it again. Then reload this page." }));
        const { error } = await Promise.race([chrome.runtime.sendMessage({ type, words, more, again }), late]);
        if (error) reply({ type: end, error });
      } catch {
        reply({ type: end, error: "The extension was updated. Reload this page and try again." });
      }
    }
  });

  // The scan page connects here and sends each result as soon as it has it.
  chrome.runtime.onConnect.addListener(port => {
    let ended = false;
    scan = port;
    port.onMessage.addListener(message => { ended ||= /end$/.test(message.type); reply(message); });
    port.onDisconnect.addListener(() => { scan = null; if (!ended) reply(port.name === "list" ? { type: "list-end", error: "The scan was closed before it finished. Everything read so far is saved." } : { type: "end", error: "The scan was closed before it finished." }); });
  });

  ready();
})();
