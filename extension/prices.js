// Competitors' own websites: finds the page with their prices and reads the plans from it.
// The page is fetched without cookies, so we see what a new visitor sees. A tab opens only for pages that are drawn by a script.

// Reads one page. It also runs inside a tab, so it must be self-contained (no outside variables).
function readPrices(doc = document, base = location.href) {
  const clean = s => (s || "").replace(/\s+/g, " ").trim();
  const BLOCK = /^(ADDRESS|ARTICLE|ASIDE|BLOCKQUOTE|BR|BUTTON|DD|DIV|DL|DT|FIGURE|FOOTER|FORM|H[1-6]|HEADER|LABEL|LI|MAIN|NAV|OL|OPTION|P|SECTION|TABLE|TD|TH|TR|UL)$/;
  const lines = []; let now = "", left = 40_000;
  const flush = head => { const text = clean(now); if (text) lines.push({ text, head }); now = ""; };
  (function walk(node, head) {
    for (const child of node?.childNodes ?? []) {
      if (--left < 0) return;
      if (child.nodeType === 3) now += child.nodeValue;
      else if (child.nodeType === 1) {
        const tag = child.tagName.toUpperCase();
        if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|DEL|S|STRIKE|IFRAME)$/.test(tag) || /line-through|strike|old-price|was-price/i.test(child.getAttribute("class") || "")) { now += " "; continue; } // old prices that are crossed out
        const block = BLOCK.test(tag), title = head || /^H[1-6]$/.test(tag);
        if (block) flush(head);
        walk(child, title);
        if (block) flush(title);
      }
    }
  })(doc.body, false);
  flush(false);

  const text = lines.map(l => l.text).join("\n"), starts = []; let at = 0;
  for (const l of lines) { starts.push(at); at += l.text.length + 1; }
  const SIGN = { "₹": "₹", RS: "₹", "RS.": "₹", INR: "₹", $: "$", US$: "$", USD: "$", "€": "€", "£": "£" };
  const AMOUNT = /(?:(?<![a-z])(₹|Rs\.?|INR|US\$|USD|\$|€|£)\s{0,3}(\d{1,3}(?:,\d{2,3})+|\d+)(\.\d{1,2})?|(?<![\d,.])(\d{1,3}(?:,\d{2,3})+|\d+)\s?\/-)(?![\d.,]*\s?(?:k|m|b|mn|bn|cr|crores?|lakhs?|lacs?|million|billion|lpa)\b)(?!\d)/gi;
  const NOT_BEFORE = /\b(saves?|saved|worth|raised|revenue|earn\w*|salary|cashback|refund|up ?to|bonus|discount|reward|turnover|funding|was|mrp|over|above|under|below)\W*(?:of\W*)?$/i, NOT_AFTER = /^[\s+*]*(off|cashback|discount|bonus|salary|saved|in (revenue|sales|savings)|lpa|worth|credits?)\b/i;
  const PER = /(?:\bper|\/|\ba|\beach)\s*(month|mo|year|yr|annum|week|day)\b|\b(monthly|yearly|annually|one[- ]time|lifetime)\b/i;
  const PERIOD = { month: "month", mo: "month", monthly: "month", year: "year", yr: "year", annum: "year", yearly: "year", annually: "year", week: "week", day: "day" };
  const KNOWN = /^(free|basic|starter|pro|premium|plus|standard|business|growth|enterprise|team|silver|gold|platinum|lite|advanced|individual|personal)( plan)?$/i;
  const plans = [], matches = [...text.matchAll(AMOUNT)]; let free = false;
  matches.forEach((m, n) => {
    let k = starts.findIndex(s => s > m.index); k = (k < 0 ? lines.length : k) - 1;
    const end = m.index + m[0].length, amount = Number((m[2] || m[4]).replace(/,/g, "") + (m[3] || ""));
    const after = text.slice(end, Math.min(end + 70, matches[n + 1]?.index ?? Infinity));
    if (lines[k].text.length > 140 || NOT_BEFORE.test(text.slice(Math.max(starts[k], m.index - 30), m.index)) || NOT_AFTER.test(after)) return; // a number in a sentence is not a price
    if (!amount) { free = true; return; }
    const said = PER.exec(after), word = (said?.[1] || said?.[2] || "").toLowerCase();
    let name = "";
    for (let j = k; j >= Math.max(0, k - 14); j--) {
      const one = lines[j].text;
      if ((lines[j].head || KNOWN.test(one)) && one.length <= 40 && !/\d{2,}\s*%|[₹$€£]|pricing|\?$|^(choose|simple|our|compare|save)\b/i.test(one) && /\p{L}/u.test(one)) { name = one; break; }
    }
    const plan = { name, amount, currency: SIGN[(m[1] || "₹").toUpperCase()], per: PERIOD[word] || (word ? "once" : "") };
    if (!plans.some(p => p.name === plan.name && p.amount === amount && p.currency === plan.currency)) plans.push(plan);
  });
  // Shops often write their prices for Google too, in a hidden block.
  if (!plans.length) for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      (function look(x, name, depth) {
        if (!x || typeof x !== "object" || depth > 8 || plans.length >= 8) return;
        const title = typeof x.name === "string" ? clean(x.name).slice(0, 60) : name, amount = Number(x.price ?? x.lowPrice), currency = SIGN[String(x.priceCurrency || "").toUpperCase()] ?? { EUR: "€", GBP: "£" }[x.priceCurrency];
        if (amount > 0 && currency) plans.push({ name: title, amount, currency, per: "" });
        for (const value of Object.values(x)) look(value, title, depth + 1);
      })(JSON.parse(script.textContent), "", 0);
    } catch { /* not written properly */ }
  }
  // The link to their prices, on the same website.
  const host = url => { try { return new URL(url, base).hostname.replace(/^www\./, ""); } catch { return ""; } }, own = host(base);
  const links = [...doc.querySelectorAll("a[href]")].flatMap(a => {
    let url; try { url = new URL(a.getAttribute("href"), base); } catch { return []; }
    const there = host(url.href), label = clean(a.textContent);
    if (url.protocol !== "https:" || !(there === own || there.endsWith(`.${own}`) || own.endsWith(`.${there}`)) || /log ?in|sign ?up|register|checkout|cart/i.test(url.pathname)) return [];
    const rank = /^(see |view |our )?(pricing|prices?|plans?( ?(&|and) ?pricing)?|pricing plans?|fees?|packages|subscriptions?|rate card)$/i.test(label) ? 2 : /\/(pricing|plans?|prices?|fees?|packages|subscription)\b[^/]*\/?$/i.test(url.pathname) ? 1 : 0;
    url.hash = "";
    return rank ? [{ rank, url: url.href }] : [];
  }).sort((a, b) => b.rank - a.rank);
  return {
    blocked: /just a moment|attention required|access denied|are you a robot|verify you are human/i.test(doc.title || ""),
    // A plan with "₹899" and "₹749 a month" shows its old price first, so only the price with a period stays. Prices without a name are extras when others have one.
    plans: plans.filter(p => p.name || !plans.some(o => o.name)).filter(p => p.per || !p.name || !plans.some(o => o.per && o.name === p.name && o.currency === p.currency)).slice(0, 8), link: links[0]?.url || "", size: text.length,
    free: free || /\bfree (plan|forever|tier)\b|\bforever free\b/i.test(text), trial: /\bfree trial\b|\b\d+[- ]days? (free )?trial\b/i.test(text),
    ask: /\b(contact (us|sales) for (a )?(price|pricing|quote)|(request|get) a (free )?quote|custom pricing)\b/i.test(text),
  };
}

// Places where many others sell. Their prices say nothing about one competitor.
const MARKETS = /(^|\.)(justdial|sulekha|indeed|naukri|foundit|internshala|glassdoor|indiamart|tradeindia|swiggy|zomato|udemy|coursera|meesho|myntra|ebay|etsy|fiverr|upwork|urbancompany|tripadvisor|makemytrip|practo|adobe|shopify|slideshare|scribd|issuu|telegram|t|economictimes|indiatimes|hindustantimes|ndtv|business-standard|moneycontrol|yourstory|inc42)\.(com|in|org|me|net|co\.in)$|\.(gov|nic|ac|edu)(\.in)?$/i;
// The websites that come up most for all the keywords. Those who pay for ads on Google come first.
function rivalSites(searches, most) {
  const sites = new Map();
  const add = (domain, url, points) => {
    if (!isCompetitor(domain) || MARKETS.test(domain) || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) return;
    const one = sites.get(domain) || { site: domain, url: "", points: 0 };
    one.points += points; one.url ||= url; sites.set(domain, one);
  };
  for (const s of searches) {
    new Set(s.ads.map(ad => ad.domain)).forEach(domain => add(domain, "", 1.5));
    s.results.forEach((r, n) => add(r.domain, r.url, 1 / (n + 1.5)));
  }
  // An article is not where they sell, so then we begin at the front page.
  return [...sites.values()].sort((a, b) => b.points - a.points).slice(0, most).map(({ site, url }) => ({ site, url: /^https:/.test(url) && !/\/(blogs?|articles?|news|guides?|posts?|resources|learn|\d{4})(\/|$)|\.pdf$/i.test(new URL(url).pathname) ? url : `https://${site}/` }));
}

async function fetchPage(url) {
  const answer = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(8_000) });
  if ([401, 403, 429].includes(answer.status)) return { blocked: true };
  if (!answer.ok || !/html/.test(answer.headers.get("content-type") || "") || !answer.url.startsWith("https:")) return null;
  return { ...readPrices(new DOMParser().parseFromString((await answer.text()).slice(0, 4_000_000), "text/html"), answer.url), url: answer.url };
}
const PRICE_PAGE = /pric|plan|fees?\b|packages|subscri/i;
async function pricesOf({ site, url }) {
  const result = (page, state = "read") => ({ site, url: page?.url || url, state, plans: page?.plans || [], free: Boolean(page?.free), trial: Boolean(page?.trial), ask: Boolean(page?.ask) });
  // Outside a price page, a lone number can be anything. It needs a name or a period.
  const sure = page => !page || page.blocked ? page : ({ ...page, plans: PRICE_PAGE.test(new URL(page.url).pathname) ? page.plans : page.plans.filter(p => p.name || p.per) });
  const get = address => fetchPage(address).catch(() => null);
  const first = sure(await get(url));
  if (first?.blocked) return result(null, "closed"); // they don't want automatic visits, so we go on
  const link = first?.link && first.link !== first.url ? first.link : "", second = sure(await get(link || new URL("/pricing", url).href));
  if (second?.plans?.length) return result(second);
  if (first?.plans.length) return result(first);
  if (second?.blocked || !running) return result(first, second?.blocked ? "closed" : "read");
  // Nothing in the page's own text: it is probably drawn by a script, so open it once in the background tab.
  if (link || !first || first.size < 800) {
    const address = link || url;
    try {
      const tabId = await open("prices", address);
      chrome.tabs.update(tabId, { muted: true }).catch(() => {});
      const page = await readUntil(tabId, readPrices, r => r.plans.length, 7), { url: there = address } = await chrome.tabs.get(tabId);
      if (page.blocked) return result(null, "closed");
      return result(sure({ ...page, url: there }));
    } catch { return result(first, first ? "read" : "closed"); }
  }
  return result(first);
}

// Reads the websites one after another and sends the list again after each one, so a stopped scan keeps what it has.
async function checkPrices(searches, send) {
  const say = text => { $("pricesStatus").textContent = `Competitors' prices: ${text}`; send({ type: "status", kind: "prices", text }); };
  const list = rivalSites(searches, 6), until = Date.now() + 120_000, sites = [];
  if (!list.length) { say("not read (no competitor websites on Google)"); return; }
  for (const [n, one] of list.entries()) {
    if (!running || Date.now() > until) break;
    say(`${n + 1} of ${list.length}, ${one.site}, reading…`);
    // A slow website gets 25 seconds, then the next one starts.
    sites.push(await Promise.race([pricesOf(one).catch(() => null), sleep(25_000)]) || { ...one, state: "closed", plans: [] });
    send({ type: "prices", sites });
  }
  const shown = sites.filter(s => s.plans.length).length;
  if (sites.length) send({ type: "done", kind: "prices" });
  say(sites.length ? `done, ${shown} of ${sites.length} websites show a price` : "not read (stopped)");
}
