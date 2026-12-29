import type { Idea } from "./engine";
import { isSentence } from "./engine";
import { marketSize, moneyPlan, priceOf, rupees, short } from "./report";

// Steps 3 to 6: business plan, brand, look and ads. Built from what the person typed and the scan, with fixed rules.
export type Brand = { name: string; line: string; voice: string; look: string; shape: string };
export const VOICES = [
  { name: "Friendly", text: "Talk like a helpful neighbour. Short, warm sentences.", hello: "Hi! Tell us what you need. We'll sort it out together." },
  { name: "Expert", text: "Calm and clear. Say exactly what happens and when.", hello: "Send your details today. You'll get your order tomorrow." },
  { name: "Playful", text: "Light and quick. One small joke, never at the customer.", hello: "You do the fun part. We'll do the boring part." },
];
export const LOOKS = [
  { name: "Night and lime", main: "#2b0f54", bright: "#c6ff4a", pale: "#f3ecff" }, { name: "Sea and sun", main: "#0b4a6f", bright: "#ffc93c", pale: "#e8f6fc" },
  { name: "Leaf and cream", main: "#14532d", bright: "#f7b267", pale: "#f4f8ee" }, { name: "Plum and rose", main: "#5b1647", bright: "#ff9ec7", pale: "#fff0f6" },
  { name: "Ink and sky", main: "#17233f", bright: "#7cc7ff", pale: "#eef4fb" },
];
export const SHAPES = ["Round", "Square", "Shield"];

const EXTRA = new Set("for the and of to in on with my our a an service services online app course business small near home from at by".split(" "));
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
export function nameIdeas(i: Idea): string[] {
  const words = i.base.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ").split(/\s+/).filter(w => w.length > 2 && !EXTRA.has(w));
  const first = cap(words[0] ?? "Idea"), last = cap(words[1] ?? "");
  return [...new Set([`${first} Mitra`, `${first} Ghar`, `Quick ${first}`, `${first} Adda`, `${first}Wala`, `My ${first} Club`, `Apna ${first}`, last ? `${first} & ${last}` : `The ${first} Co`])];
}
export function lineIdeas(i: Idea): string[] {
  const who = i.customer.toLowerCase(), what = isSentence(i.base) ? "This" : cap(i.base);
  return [who ? `${what}, made for ${who}` : `${what}, made simple`, `${what} without the hassle`, priceOf(i) ? `${what} from ${rupees(priceOf(i))}` : `${what} you can start today`];
}
export const brandOf = (i: Idea): Brand => ({ name: nameIdeas(i)[0], line: lineIdeas(i)[0], voice: VOICES[0].name, look: LOOKS[0].name, shape: SHAPES[0], ...i.brand });
export const lookOf = (b: Brand) => LOOKS.find(l => l.name === b.look) ?? LOOKS[0];

const escape = (t: string) => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
// The logo as a picture file: the first letter on a shape. It is a starting point, not a finished logo.
export function logoSvg(b: Brand) {
  const { main, bright } = lookOf(b);
  const shape = { Round: `<circle cx="100" cy="100" r="92" fill="${main}"/>`, Square: `<rect x="10" y="10" width="180" height="180" rx="38" fill="${main}"/>`, Shield: `<path d="M100 8 182 38v62c0 46-34 76-82 92-48-16-82-46-82-92V38z" fill="${main}"/>` }[b.shape] ?? "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="800" height="800">${shape}<text x="100" y="138" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="108" fill="${bright}">${escape([...(b.name.trim() || "A")][0].toUpperCase())}</text></svg>`;
}

export function adIdeas(i: Idea) {
  const b = brandOf(i), price = priceOf(i), end = "Send us a message on WhatsApp to see a sample.";
  return [
    { name: "Start with the problem", head: b.line, text: [i.problem || "What is the most annoying part for your customer? Write it here.", i.offer, end].join("\n\n") },
    { name: "Start with the price", head: price ? `Only ${rupees(price)}` : "Add your price", text: [`${i.offer}${price ? ` for ${rupees(price)}` : ""}.`.replace("..", "."), i.different && `${i.different}.`, end].filter(Boolean).join("\n\n") },
    { name: "Start with a question", head: i.customer ? `For ${i.customer.toLowerCase()}` : b.name, text: [isSentence(i.base) ? "Does this sound like what you need?" : `Looking for ${i.base}?`, i.offer, "We are taking our first five orders now.", end].join("\n\n") },
  ];
}
export const WEEK = [
  ["Monday", "Show the problem in one photo or a 10-second video."], ["Tuesday", "Show how you make or do it."], ["Wednesday", "Answer the question people ask you most."], ["Thursday", "Show one finished sample, with its price."],
  ["Friday", "Ask people to choose between two versions."], ["Saturday", "Share what a real customer said, if they agree."], ["Sunday", "Say how many orders you can take next week."],
];

// The business plan as headings and text. A part without facts says what to add.
export function businessPlan(i: Idea): { title: string; text: string; missing?: boolean }[] {
  const e = i.evidence, size = marketSize(i), money = moneyPlan(i), b = brandOf(i), price = priceOf(i);
  const part = (title: string, text: string | false | null | undefined, ask: string) => (text ? { title, text } : { title, text: ask, missing: true });
  return [
    part("The idea", `${i.brand?.name || i.title}: ${i.offer}`, "Write what you sell under Edit idea."),
    part("The customer", i.customer, "Write who it is for under Edit idea."), part("The problem", i.problem, "Write their problem under Edit idea."),
    part("Offer and price", price > 0 && `${i.offer.replace(/[.\s]+$/, "")}, for ${rupees(price)}.${i.different ? ` ${i.different}.`.replace("..", ".") : ""}`, "Add your price under Edit idea."),
    part("The market", size && `${short(size.all)} a year in total, ${short(size.fit)} fits this offer, and ${short(size.share)} is the goal. That is ${size.customers.toLocaleString("en-IN")} customers a year.`, "Fill in the numbers in the Market analysis."),
    part("Competitors", Boolean(e?.sellers) && e && `We counted ${e.sellers} sellers in Facebook ads. ${e.lasting} kept an ad running for 60 days or more. The longest running are ${e.timeline.slice(0, 3).map(s => s.name).join(", ")}.${e.price ? ` The usual starting price is ₹${e.price}.` : ""}`, "Check the idea to count competitors."),
    part("Getting customers", `Start with 15 conversations and one ${rupees(2000)} ad that opens a WhatsApp chat. Message: ${b.line}.`, ""),
    part("Money", money && `Each customer leaves ${rupees(money.each)} after costs and ads. ${money.needed == null ? "At these numbers it never breaks even." : `It breaks even at ${money.needed} customers a month.`} After 12 months the total is ${rupees(money.year[11])}.`, "Fill in your numbers in the Financial plan."),
    part("Proof so far", i.talks + i.paid + i.spend > 0 && `${i.talks} conversations, ${rupees(i.spend)} spent on ads, ${i.enquiries} enquiries and ${i.paid} paid orders.`, "Record your test in the validator, under Test it in the Idea validator."),
    part("Next 90 days", "Days 1 to 30: get 5 paid orders by hand. Days 31 to 60: deliver them and fix the most common complaint. Days 61 to 90: build only what buyers asked for.", ""),
  ];
}

export function emails(i: Idea) {
  const b = brandOf(i), price = priceOf(i), cost = price ? rupees(price) : "[your price]", bye = `\n\n${b.name}`;
  return [
    { when: "Day 1: hello", subject: `Welcome to ${b.name}`, text: `Hi [name],\n\nThanks for asking about us. ${i.problem ? `You may know this problem: ${i.problem}` : "[Say their problem in one sentence.]"}\n\nThis is what we do: ${i.offer}\n\nReply with one line about what you need. A real person reads every email.${bye}` },
    { when: "Day 3: show it", subject: "See a sample before you pay", text: `Hi [name],\n\nHere is a sample: [link]\n\n${i.different ? `What makes it different: ${i.different}.\n\n` : ""}What would you change? Just reply.${bye}` },
    { when: "Day 5: the offer", subject: `Your order, for ${cost}`, text: `Hi [name],\n\nYou can order now for ${cost}. You get: ${i.offer}\n\nTo start, reply "yes" and we'll send the payment link.\n\nNot for you? Tell us why. It helps us make it better.${bye}` },
    { when: "After the order: ask", subject: "How did it go?", text: `Hi [name],\n\nThank you for your order. What was good, and what was not?\n\nIf you know one friend who needs this too, please send them our way.${bye}` },
  ];
}
// Each scene is a time, what to show, and what to say.
export function ugcScripts(i: Idea): { name: string; scenes: [string, string, string][] }[] {
  const b = brandOf(i), price = priceOf(i), thing = isSentence(i.base) ? "this" : i.base, end: [string, string, string] = ["22 to 30 seconds", "The WhatsApp chat or the order page", `${price ? `It starts at ${rupees(price)}. ` : ""}Send ${b.name} a message to see a sample.`];
  return [
    { name: "The problem first", scenes: [["0 to 4 seconds", "Your face, close to the camera, with the problem in your hand or on screen", i.problem || "[Say the most annoying part.]"], ["4 to 12 seconds", "The old, slow way of doing it", "This is how most people do it today."], ["12 to 22 seconds", `${b.name} doing the job`, i.offer], end] },
    { name: "How it is made", scenes: [["0 to 4 seconds", "Your hands starting the work", `Here is how we make ${thing}.`], ["4 to 14 seconds", "Three quick steps, filmed from above", "First this, then this, and then we check it."], ["14 to 22 seconds", "The finished order", i.different ? `The difference: ${i.different.toLowerCase()}.` : "[Say what makes yours different.]"], end] },
    { name: "First try, for a creator", scenes: [["0 to 4 seconds", "The creator opening it for the first time", `${b.name} sent me this to try. Let's see.`], ["4 to 14 seconds", "Using it, without cuts", "[Say what you really notice, good or bad.]"], ["14 to 22 seconds", "The result, next to how it was before", "[Say who this is good for, and who can skip it.]"], end] },
  ];
}
export function leanCanvas(i: Idea): { title: string; text: string; missing?: boolean }[] {
  const e = i.evidence, m = i.money, money = moneyPlan(i), price = priceOf(i);
  const box = (title: string, text: string | false | null | undefined, ask: string) => (text ? { title, text } : { title, text: ask, missing: true });
  return [
    box("Problem", i.problem, "Write their problem under Edit idea."), box("Customers", i.customer, "Write who it is for under Edit idea."), box("Why choose you", i.different, "Write what makes you different under Edit idea."),
    box("Solution", i.offer, "Write what you sell under Edit idea."), box("Channels", `${e?.byHand ? "Facebook and Instagram ads that open a WhatsApp chat, as other sellers do" : "Facebook and Instagram ads that open a WhatsApp chat"}. Friends of your first buyers.`, ""),
    box("Money in", price > 0 && `${rupees(price)} for each order${m && m.orders > 1 ? `, about ${m.orders} orders from each customer` : ""}.`, "Add your price under Edit idea."),
    box("Costs", m && m.cost + m.ad + m.fixed > 0 && `${rupees(m.cost)} for each order, ${rupees(m.ad)} of ads for each customer, and ${rupees(m.fixed)} a month.`, "Fill in your numbers in the Financial plan."),
    box("Key numbers", `Paid orders: ${i.paid}. ${money?.needed ? `Customers a month to break even: ${money.needed}.` : "First goal: 5 paid orders."}`, ""),
    box("Unfair advantage", "", "What do you have that others can't copy quickly? A skill, contacts, a place or a language. Add it to your notes."),
  ];
}
