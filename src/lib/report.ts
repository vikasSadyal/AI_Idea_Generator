import type { NextPlan, Swot } from "./deep";
import { planPrice } from "./research";
import { copyTexts, GOOGLE_MAX, googlePoints, harder, riskFlags, STRONG, verdictFor, type Evidence, type Idea } from "./engine";

// Everything the idea report shows that isn't stored: worked out from the scan, the test numbers and what the person typed.
// Nothing here guesses. If a number is missing, the report asks for it.
export type Market = { people: number; fit: number; share: number };
export type Money = { cost: number; ad: number; orders: number; customers: number; fixed: number; start: number };
export const BOARD = ["To test", "Testing", "True", "Not true"] as const;
export type BoardStatus = (typeof BOARD)[number];

export const rupees = (n: number) => `${n < 0 ? "-" : ""}₹${Math.abs(Math.round(n)).toLocaleString("en-IN")}`;
// ₹1.2 crore reads better than a long row of digits.
export const short = (n: number) => (n >= 1e7 ? `₹${+(n / 1e7).toFixed(1)} crore` : n >= 1e5 ? `₹${+(n / 1e5).toFixed(1)} lakh` : rupees(n));
export const priceOf = (i: Idea) => Number(String(i.price).replace(/[^\d.]/g, "")) || 0;

// The parts of the score, with the same sums as in engine.ts. Prices are what is left over of Facebook's part.
export function scoreParts(e: Evidence) {
  const curve = (n: number, half: number) => 1 - 2 ** (-n / half);
  const more = harder(e.reads), lasting = 40 * curve(e.lasting, 4 * more), chat = 20 * curve(e.byHand, 4 * more), age = 15 * Math.min(1, e.oldest / 365);
  const price = Math.max(0, Math.min(25, (e.facebook ?? e.score) - lasting - chat - age));
  const g = e.google, part = g ? 1 - GOOGLE_MAX / 100 : 1;
  const parts = [
    { name: "Lasting ads", got: lasting, max: 40, shown: `${e.lasting} of ${e.sellers} sellers kept an ad running for 60 days or more.`, fix: "Look for a nearby subject where more sellers keep advertising." },
    { name: "Clear prices", got: price, max: 25, shown: e.price ? `Sellers usually start at ₹${e.price}.` : "The ads we read don't show a price.", fix: "Message three sellers and ask what they charge." },
    { name: "Orders by chat", got: chat, max: 20, shown: `${e.byHand} ${e.byHand === 1 ? "seller takes" : "sellers take"} orders through chat or social links.`, fix: "Few sellers work by hand, so ask buyers what is still slow or annoying." },
    { name: "Age of the oldest ad", got: age, max: 15, shown: `The oldest ad has run for ${e.oldest} days.`, fix: "This subject is new in ads. Scan it again in a month." },
  ].map(p => ({ ...p, got: p.got * part, max: p.max * part }));
  if (g) parts.push({ name: "Ads on Google", got: googlePoints(g), max: GOOGLE_MAX, shown: `${g.read > 1 ? `${g.paid} of ${g.read} keywords had ads on Google.` : g.paid ? "There were ads on Google." : "We saw no ads on Google."}${g.sellers ? ` ${g.sellers} ${g.sellers === 1 ? "website" : "websites"} paid for them.` : ""}`, fix: "Few businesses pay for these searches. Try words a buyer types, such as a price or a city." });
  return parts.map(p => ({ ...p, got: Math.round(p.got), percent: Math.round((p.got / p.max) * 100) })).sort((a, b) => a.percent - b.percent);
}

export function signalFor(i: Idea): { word: string; good: boolean; line: string; next: string } {
  const test = verdictFor(i);
  if (test.tone === "good") return { word: "Build", good: true, line: "Five or more people have paid. Build the first version.", next: "Build only what those people paid for." };
  if (test.tone === "bad") return { word: "Stop", good: false, line: test.text, next: "Change the customer or the offer, then test again." };
  if (!i.evidence?.sellers) return { word: "No score", good: false, line: !i.check ? "This idea hasn't been checked yet." : i.evidence ? "We read the Facebook ads and found no related sellers." : i.check.kind === "live" ? `Facebook's ads couldn't be read, so there is no score yet.${i.check.why ? ` ${i.check.why.replace(/[.\s]+$/, "")}.` : ""}` : "We haven't researched this idea yet. That doesn't make it a bad one.", next: !i.check ? "Check the idea first." : i.check.kind === "live" && !i.evidence ? "Scan it again." : "Scan it with the Chrome extension, or ask 5 people about the problem." };
  if (i.evidence.score >= STRONG) return { word: "Go", good: true, line: "Sellers keep paying to advertise this. Now find out if people will pay you.", next: "Get 5 paid orders before you build." };
  return { word: "Weak", good: false, line: "Few sellers keep advertising this. Change the idea or drop it.", next: "Try another customer, or check a nearby idea." };
}

export function goodSigns({ evidence: e, check, paid }: Idea): string[] {
  const change = check?.trend?.yearChange;
  return [
    paid > 0 && `${paid} ${paid === 1 ? "person has" : "people have"} already paid you.`,
    e && e.lasting > 0 && `${e.lasting} ${e.lasting === 1 ? "seller has" : "sellers have"} paid for ads for 60 days or more.`,
    e && e.oldest >= 180 && `One ad has been running for ${e.oldest} days.`,
    e?.price && `Buyers already see prices. Sellers usually start at ₹${e.price}.`,
    e && e.byHand > 0 && `${e.byHand} ${e.byHand === 1 ? "seller takes" : "sellers take"} orders by chat, so you can start without an app.`,
    change != null && change > 0 && `Google searches are up ${change}% in a year.`,
    check?.google?.ads && "Businesses pay for Google ads on these words.",
  ].filter((x): x is string => typeof x === "string");
}

// What must be true for the idea to work. The limits match verdictFor(): 15 conversations, ₹2,000, 5 paid orders.
export function assumptions(i: Idea) {
  const price = priceOf(i);
  return [
    { id: "pay", risk: "High", say: `People will pay ${price ? rupees(price) : "your price"} for this.`, test: "Show the offer and the price to 15 people. Ask them to pay now.", time: "1 week", pass: "5 paid orders", stop: "15 conversations and nobody paid" },
    { id: "ads", risk: "High", say: "An ad can bring buyers at a cost you can afford.", test: "Spend ₹2,000 on one Facebook ad that opens a WhatsApp chat.", time: "1 week", pass: "The ad cost for each order is less than you keep from it", stop: "₹2,000 spent and nobody paid" },
    { id: "problem", risk: "Medium", say: "The problem happens often enough to matter.", test: "Ask 5 people when it last happened, and what they did.", time: "2 days", pass: "3 of 5 had it in the last month", stop: "Nobody remembers the last time" },
    { id: "different", risk: "Low", say: i.different ? `People care about this: ${i.different.toLowerCase()}.` : "People care about what makes you different.", test: "Show your offer beside one competitor's. Ask which they would buy.", time: "2 days", pass: "3 of 5 choose yours", stop: "They only ask who is cheaper" },
  ];
}

export function marketSize(i: Idea) {
  const m = i.market, price = priceOf(i) * (i.money?.orders || 1);
  if (!m?.people || !price) return null;
  const all = m.people * price, fit = all * (m.fit / 100);
  return { all, fit, share: fit * (m.share / 100), customers: Math.round(m.people * (m.fit / 100) * (m.share / 100)) };
}

export function moneyPlan(i: Idea) {
  const m = i.money, price = priceOf(i);
  if (!m || !price || !m.ad) return null;
  const value = (price - m.cost) * (m.orders || 1), each = value - m.ad, month = m.customers * each - m.fixed;
  const row = (name: string, why: string, ad: number, worth: number) => ({ name, why, ad: m.ad * ad, value: value * worth, ratio: (value * worth) / (m.ad * ad) });
  return {
    value, each, month, ratio: value / m.ad,
    needed: each > 0 ? Math.ceil(m.fixed / each) : null,
    payback: month > 0 ? Math.ceil(m.start / month) : null,
    year: Array.from({ length: 12 }, (_, k) => (k + 1) * month - m.start),
    cases: [row("If things go badly", "Ads cost 60% more, and customers are worth 35% less", 1.6, .65), row("As planned", "The numbers above", 1, 1), row("If things go well", "Ads cost 25% less, and customers are worth 25% more", .75, 1.25)],
  };
}

export function stages(i: Idea) {
  return [
    { name: "Check the idea", done: Boolean(i.check || i.evidence), at: "score" },
    { name: "Size the market", done: Boolean(marketSize(i)), at: "market" },
    { name: "Work out the money", done: Boolean(moneyPlan(i)), at: "money" },
    { name: "Talk to 15 people", done: i.talks >= 15 || i.paid >= 5, at: "test" },
    { name: "Get 5 paid orders", done: i.paid >= 5, at: "test" },
    { name: "Build the first version", done: Boolean(i.built), at: "test" },
  ];
}

export function investorChecks(i: Idea) {
  const e = i.evidence, size = marketSize(i), money = moneyPlan(i), trend = i.check?.trend?.yearChange;
  const see = (known: unknown, good: boolean) => (!known ? "Not known" : good ? "Good" : "Weak");
  return [
    { name: "Demand", mark: see(e?.sellers, (e?.score ?? 0) >= STRONG), why: e?.sellers ? `Evidence score ${e.score} of 100.` : "No evidence yet." },
    { name: "Paid orders", mark: i.paid >= 5 ? "Good" : i.paid || i.talks || i.spend ? "Weak" : "Not known", why: `${i.paid} of 5 paid orders.` },
    { name: "Market size", mark: see(size, (size?.share ?? 0) >= 1e7), why: size ? `${short(size.share)} a year within reach. We call ₹1 crore good.` : "Fill in the Market part." },
    { name: "Money per customer", mark: see(money, (money?.ratio ?? 0) >= 3), why: money ? `A customer is worth ${money.ratio.toFixed(1)} times what the ad costs. Many investors look for 3.` : "Fill in the Money part." },
    { name: "Timing", mark: see(trend != null, (trend ?? 0) >= 0), why: trend != null ? `Searches changed ${trend > 0 ? "+" : ""}${trend}% in a year.` : "A scan with the Chrome extension shows this." },
    { name: "Room for you", mark: (e?.sellers ?? 0) >= 15 ? "Weak" : "Not known", why: e?.sellers ? `${e.sellers} ${e.sellers === 1 ? "seller" : "sellers"} seen on Facebook. ${e.sellers >= 15 ? "You need a clear difference." : "That alone doesn't show there is room. Open the sites at the top of Google too."}` : "No sellers counted yet." },
  ];
}

export const toughQuestions = (i: Idea) => [
  i.evidence?.sellers ? `${i.evidence.sellers} sellers advertise around these words. Why would anyone choose you?` : "Nobody seems to advertise this. How do you know people want it?",
  priceOf(i) ? `Why will people pay ${rupees(priceOf(i))}, and not less?` : "What will you charge, and why?",
  i.paid ? `${i.paid} people paid. How did you find them, and can you find 100 more?` : "Who has paid you so far?",
  "What does it cost you to get one customer?", "What happens if a bigger seller copies you?",
];
export const interview = (i: Idea) => copyTexts.questions(i).split("\n").map(q => q.replace(/^\d+\. /, ""));

const FIXES: [RegExp, string][] = [
  [/No sellers have been counted/, "Check the idea again, or ask 5 people about the problem."], [/No related sellers/, "Ask 5 people about the problem before you spend any money."], [/60 days/, "Start with a small test. Don't copy these ads."],
  [/already advertising/, "Pick one kind of customer and serve only them."], [/don't show prices/, "Message three sellers as a buyer."],
  [/more than you earn/, "Sell a bundle, or something people buy again."], [/searches are down/, "Test fast, and don't buy stock yet."], [/Nobody has paid/, "Ask for payment in your next conversation."],
];
export const risksWithFixes = (i: Idea) => riskFlags(i).map(risk => ({ risk, fix: FIXES.find(([test]) => test.test(risk))?.[1] ?? "Test this before you build." }));

// The result in plain words.
export const ANSWERS: Record<string, string> = { Build: "Yes. Build it.", Go: "Yes, it is worth testing.", Weak: "Not strong enough yet.", Stop: "No. Stop or change it.", "No score": "We don't know yet." };

// Four questions a beginner asks, answered from what was counted.
export function answers({ evidence: e, check }: Idea): [string, string, string][] {
  const change = check?.trend?.yearChange, share = e?.sellers ? e.lasting / e.sellers : 0;
  const web = check?.prices?.find(s => s.plans.length);
  const none = e ? "No ads running" : "Not known"; // Facebook was read and had none, or it wasn't read
  return [
    ["Do people pay for this?", !e?.sellers ? none : share >= .5 ? "Yes" : e.lasting ? "Some do" : "No sign", e?.sellers ? `${e.lasting} of ${e.sellers} sellers kept an ad running for 60 days or more.` : "Sellers who keep paying for ads show this."],
    ["Is it crowded?", !e?.sellers ? none : e.sellers >= 15 ? "Yes" : "Not on Facebook", e?.sellers ? `We saw ${e.sellers} ${e.sellers === 1 ? "seller" : "sellers"}. ${e.sellers >= 15 ? "You need a clear difference." : "Look at the sites on Google too."}` : "We count the sellers in Facebook ads."],
    ["What do sellers charge?", e?.price ? `₹${e.price}` : web ? planPrice(web.plans[0]) : e?.sellers ? "No price in ads" : none, e?.price ? "The price most of them start at." : web ? `On ${web.site}. The ads don't say a price, so this is from a competitor's website.` : e?.sellers ? `${e.sellers} ${e.sellers === 1 ? "seller advertises" : "sellers advertise"}, but the ads don't say a price. Ask three of them.` : "We read prices from their ads."],
    ["Are more people searching?", change == null ? "Not known" : change > 0 ? "Yes" : change < 0 ? "No, fewer" : "The same", change == null ? "The full scan reads Google Trends." : `Google searches: ${change > 0 ? "+" : ""}${change}% in a year.`],
  ];
}

// The same boxes without AI: only what was counted or typed.
export function swotOf(i: Idea): Swot {
  const { evidence: e, check } = i, change = check?.trend?.yearChange, results = check?.google?.results ?? [];
  const list = (...x: (string | false | null | undefined | 0)[]) => x.filter((t): t is string => Boolean(t));
  return {
    strengths: list(i.different && `${i.different}.`, i.paid > 0 && `${i.paid} paid orders already.`, i.first && `You can start small. ${i.first}`),
    weaknesses: list(!i.paid && "Nobody has paid you yet.", !priceOf(i) && "You have no price yet.", !i.talks && "You haven't talked to a buyer yet."),
    opportunities: list(change != null && change > 0 && `Google searches are up ${change}% in a year.`, e && e.lasting > 0 && `${e.lasting} ${e.lasting === 1 ? "seller keeps" : "sellers keep"} paying for ads for 60 days or more, so buyers exist.`, check?.trend?.rising?.length && `People now search for: ${check.trend.rising.slice(0, 3).join(", ")}.`),
    threats: list(results.length > 0 && `${results.length} sites are already at the top of Google for these words.`, e && e.sellers >= 15 && `${e.sellers} sellers advertise around these words.`, change != null && change < 0 && `Google searches are down ${-change}% in a year.`, "A bigger seller can copy you."),
  };
}
export const NEXT_90: NextPlan = {
  week: ["Talk to 5 people who have this problem.", "Message three sellers as a buyer, and note their price.", "Show your offer and price, and ask for payment."],
  month: ["Finish 15 conversations.", "Spend ₹2,000 on one ad that opens a WhatsApp chat.", "Get 5 paid orders and do the work by hand."],
  quarter: ["Build only the step those buyers used most.", "Ask each buyer to bring one friend.", "Scan the market again and compare the score."],
};
