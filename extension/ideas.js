// Ideas page: generator, list and builder. Saved in chrome.storage.local under "ideas".
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const status = text => { $("status").textContent = text; };
let ideas = {};
let openId = null;
const persist = () => chrome.storage.local.set({ ideas });

function addIdeas(fresh) {
  let added = 0;
  for (const idea of fresh) {
    const old = ideas[idea.id];
    // Ideas already in the list keep your changes; only the evidence is refreshed.
    if (old) old.evidence = idea.evidence;
    else { ideas[idea.id] = idea; added++; }
  }
  return added;
}
async function generateFrom(runs) {
  if (!runs.length) { status("No saved Facebook ads yet. Run \"Everything together\" or \"Facebook Ads\" first."); return; }
  const fresh = IDEAS.generate(runs);
  const added = addIdeas(fresh);
  await persist();
  if (!openId && fresh.length) openId = fresh[0].id;
  status(`Checked ${runs.length} keywords: ${fresh.length} had enough related ads, ${added} new ideas added.`);
  render();
}

function renderList() {
  const filter = $("filter").value;
  const shown = Object.values(ideas).filter(i => (filter ? i.status === filter : i.status !== "Dropped"))
    .sort((a, b) => (b.evidence?.score ?? -1) - (a.evidence?.score ?? -1));
  $("count").textContent = `(${shown.length})`;
  $("list").innerHTML = shown.map(i => `<li><button data-id="${esc(i.id)}" class="${i.id === openId ? "on" : ""}" ${i.id === openId ? 'aria-current="true"' : ""}>
    <span class="idea-score ${i.evidence?.score >= 50 ? "top" : ""}">${i.evidence ? i.evidence.score : "–"}</span><b>${esc(i.title)}</b>
    <span class="muted">${i.evidence ? `${i.evidence.lasting} of ${i.evidence.sellers} sellers past 60 days` : "Your own idea"}${i.status === "New" ? "" : ` (${esc(i.status)})`}</span>
  </button></li>`).join("") || `<li class="empty muted">${filter ? "No ideas with this status." : "Press Generate ideas to start."}</li>`;
}

// One bar per seller: how many days they have kept their longest ad running.
function lifeChart(e) {
  const sellers = e.timeline || e.examples;
  const max = Math.max(120, Math.min(730, Math.max(...sellers.map(x => x.days))));
  const width = days => Math.min(100, days / max * 100) * 0.8; // leaves room for the label
  return `<div class="life" style="--line60:${width(60)}%">${sellers.map(x => `<div class="life-row">
      <span class="life-name" title="${esc(x.name)}">${esc(x.name)}</span>
      <span class="life-track"><span class="life-bar ${x.days >= 60 ? "long" : ""}" style="width:${width(x.days)}%"></span><span class="life-label" style="left:${width(x.days)}%">${x.days} days</span></span>
    </div>`).join("")}</div>
    <p class="life-key">The line marks 60 days. Sellers rarely keep paying that long for ads that don't work, but it doesn't prove profit.</p>`;
}

const FIELDS = [["title", "Idea name", 0, "full"], ["customer", "Who is it for?"], ["price", "Price (₹)"], ["problem", "Their problem", 3], ["offer", "What you sell", 3], ["different", "Why choose you?", 2], ["first", "First version", 2], ["notes", "Notes", 3, "full"]];
const COUNTS = [["talks", "Conversations"], ["spend", "Ad spend (₹)"], ["enquiries", "Enquiries"], ["paid", "Paid orders"]];
function renderVerdict() {
  const v = IDEAS.verdict(ideas[openId]);
  $("verdict").textContent = v.text;
  $("verdict").className = `verdict ${v.tone}`;
}
function renderBuilder() {
  const i = ideas[openId];
  if (!i) { $("builder").innerHTML = `<h2>Pick an idea to build</h2><p class="facts">Its evidence, plan and test will open here.</p>`; return; }
  const e = i.evidence;
  $("builder").innerHTML = `<div class="row between">
      <label>Status <select id="f-status">${["New", "Shortlist", "Testing", "Building", "Dropped"].map(x => `<option ${x === i.status ? "selected" : ""}>${x}</option>`).join("")}</select></label>
      <button id="angle" title="Rewrites the idea for a different group of customers">Try another customer</button>
    </div>
    <h2 id="title">${esc(i.title)}</h2>
    <p class="facts">${e ? `Evidence ${e.score} of 100. ${e.byHand} of ${e.sellers} sellers take orders through chat or social links.${e.price ? ` Typical starting price ₹${e.price}.` : ""}` : "No ad evidence yet. Research this keyword to add some."}</p>
    <p id="verdict"></p>
    ${e?.examples.length ? `<h3>How long sellers have kept their ads running</h3>${lifeChart(e)}` : ""}
    <h3>Shape it</h3>
    <div class="fields">${FIELDS.map(([id, label, rows, full]) => `<label class="field ${full || ""}">${label}${rows ? `<textarea data-f="${id}" rows="${rows}">${esc(i[id])}</textarea>` : `<input data-f="${id}" value="${esc(i[id])}">`}</label>`).join("")}</div>
    <h3>Record your test</h3>
    <div class="row">${COUNTS.map(([id, label]) => `<label>${label} <input type="number" min="0" data-n="${id}" value="${i[id]}"></label>`).join("")}</div>
    <h3>Copy and use</h3>
    <div class="row"><button data-copy="claude" class="primary">Copy prompt for Claude</button><button data-copy="ad">Copy ad text</button><button data-copy="whatsapp">Copy WhatsApp message</button><button data-copy="questions">Copy interview questions</button></div>
    <p id="copied" class="status" aria-live="polite"></p>
    ${e?.examples.length ? `<details><summary>Read the sellers' ads</summary><div class="table-wrap"><table><thead><tr><th>Seller</th><th>Days</th><th>From</th><th>Ad</th></tr></thead><tbody>
      ${e.examples.map(x => `<tr><td>${esc(x.name)}</td><td class="num">${x.days}</td><td class="num">${x.price ? `₹${x.price}` : ""}</td><td>${esc(x.text)}</td></tr>`).join("")}</tbody></table></div></details>` : ""}`;
  renderVerdict();
}
function render() { renderList(); renderBuilder(); }

$("list").addEventListener("click", event => {
  const button = event.target.closest("button[data-id]");
  if (button) { openId = button.dataset.id; render(); }
});
$("filter").addEventListener("change", renderList);
$("builder").addEventListener("input", event => {
  const i = ideas[openId], { f, n } = event.target.dataset;
  if (event.target.id === "f-status") i.status = event.target.value;
  else if (f) { i[f] = event.target.value; i.edited = true; if (f === "title") $("title").textContent = i.title; }
  else if (n) { i[n] = Math.max(0, Number(event.target.value) || 0); renderVerdict(); }
  else return;
  persist();
  renderList();
});
$("builder").addEventListener("click", async event => {
  const i = ideas[openId];
  if (event.target.id === "angle") {
    if (i.edited && !confirm("Replace your changes to this idea? Notes and test numbers are kept.")) return;
    const next = IDEAS.make(i.base, i.evidence, i.keywords, i.angle + 1);
    const { status: s, notes, talks, spend, enquiries, paid, createdAt } = i;
    ideas[openId] = { ...next, id: i.id, status: s, notes, talks, spend, enquiries, paid, createdAt };
    await persist();
    render();
  }
  const kind = event.target.dataset.copy;
  if (kind) {
    const text = IDEAS.texts[kind](i);
    try { await navigator.clipboard.writeText(text); $("copied").textContent = "Copied. Read it through before you send it."; }
    catch { $("copied").textContent = text; }
  }
});
$("generate").addEventListener("click", async () => generateFrom(Object.values(await FB.load())));
$("addOwn").addEventListener("click", async () => {
  const base = $("own").value.trim().toLowerCase();
  if (!base) { status("Type an idea first."); return; }
  if (!ideas[base]) ideas[base] = IDEAS.make(base, null, [base]);
  openId = base;
  $("own").value = "";
  await persist();
  status("Added. Shape it in the builder.");
  render();
});
$("file").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const { facebookAds } = JSON.parse(await file.text());
    if (!Array.isArray(facebookAds)) throw new Error();
    await generateFrom(facebookAds);
  } catch { status("That isn't a research file. Use \"Download research file\" on the research page to make one."); }
  event.target.value = "";
});
chrome.storage.local.get("ideas").then(saved => { ideas = saved.ideas || {}; render(); });
