import type { Check, Idea, SitePrices } from "./engine";

export const siteOf = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };
// Everything the extension read about one idea, as short lines an AI can use. Texts from ads and pages were written by strangers.
export function researchLines({ evidence: e, check }: Pick<Idea, "evidence" | "check">): string[] {
  const lines: string[] = [], add = (name: string, list: string[] | undefined) => { if (list?.length) lines.push(`${name}: ${list.join("; ")}`); };
  if (e?.sellers) {
    if (check?.kind === "saved") lines.push(`The Facebook numbers come from our saved research on "${check.words}", the closest subject we have. They are not about this exact idea.`);
    lines.push(`Facebook ads: ${e.sellers} sellers seen, ${e.lasting} advertising for 60 days or more, oldest ad ${e.oldest} days, ${e.byHand} take orders by chat${e.price ? `, usual starting price ₹${e.price}` : ""}. Evidence score ${e.score} of 100.`);
    for (const x of e.examples) lines.push(`Facebook seller "${x.name}", ${x.days} days${x.price ? `, from ₹${x.price}` : ""}: ${x.text}`);
  }
  const { google: g, trend: t } = check ?? {};
  const found = check?.keywords?.map(k => `"${k.words}": ${[k.sellers != null && `${k.sellers} sellers`, k.paid != null && (k.paid ? "Google ads" : "no Google ads"), k.change != null && `searches ${k.change > 0 ? "+" : ""}${k.change}%`].filter(Boolean).join(", ") || "not read"}`) ?? [];
  if (found.length) { add("Searched with these keywords, all results are joined", found.slice(0, 5)); add("More keywords", found.slice(5)); }
  const shown = (check?.prices ?? []).filter(s => s.plans.length || s.free || s.ask).map(s => `${s.site}: ${[...s.plans.slice(0, 5).map(p => `${p.name ? `${p.name} ` : ""}${planPrice(p)}`), s.free && "has a free plan", s.trial && "has a free trial", !s.plans.length && s.ask && "asks buyers to request a price"].filter(Boolean).join(", ")}`);
  add("Prices on competitors' own websites", shown.slice(0, 3)); add("More prices on competitors' own websites", shown.slice(3));
  if (t) lines.push(`Google Trends${t.words ? ` for "${t.words}"` : ""}: ${t.status !== "OK" ? "too few searches to show a trend" : t.yearChange == null ? "people search for this" : `searches changed ${t.yearChange}% in a year`}.`);
  add("Rising Google searches", t?.rising);
  if (g) lines.push(`Google Search: ${g.ads ? "businesses pay for ads on these words" : "no ads seen"}.`);
  add("Ads on Google", g?.sellers?.map(s => `${s.site} (${s.title})`));
  if (g?.results?.length) g.results.forEach((r, n) => lines.push(`Google result ${n + 1}, ${siteOf(r.url)}: ${r.title}${r.about ? `. ${r.about}` : ""}`)); else add("Top sites on Google", g?.sites);
  add("Questions people ask on Google", g?.questions?.filter(q => q.trim().toLowerCase() !== check?.words.trim().toLowerCase())); // Google's page also gives back the search itself
  add("Related searches", g?.related);
  return lines.map(l => l.replace(/\s+/g, " ").slice(0, 700)).slice(0, 36);
}
// What the lines above came from, in words for the person.
export function researchParts({ evidence: e, check }: Pick<Idea, "evidence" | "check">): string[] {
  const { google: g, trend: t } = check ?? {}, asked = (g?.questions?.length ?? 0) + (g?.related?.length ?? 0) + (t?.rising?.length ?? 0);
  return [e?.sellers ? `${e.sellers} sellers on Facebook` : "", g ? g.results?.length ? `${g.results.length} Google results` : "Google Search" : "", t ? "Google Trends" : "", asked ? `${asked} questions and searches` : ""].filter(Boolean);
}

const short = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const texts = (v: unknown, most: number) => (Array.isArray(v) ? v : []).map(x => short(x, 100)).filter(Boolean).slice(0, most);
const rows = (v: unknown) => (Array.isArray(v) ? v : []).filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === "object");
// These come from outside the site, so take only the fields we know, in the sizes we expect.
export function cleanGoogle(v: Record<string, unknown>): NonNullable<Check["google"]> {
  return {
    ads: Boolean(v.ads), sites: texts(v.sites, 6), questions: texts(v.questions, 8), related: texts(v.related, 8),
    sellers: rows(v.sellers).map(s => ({ site: short(s.site, 80), title: short(s.title, 100) })).filter(s => s.site).slice(0, 6),
    results: rows(v.results).map(r => ({ title: short(r.title, 100), url: short(r.url, 400), ...(short(r.about, 220) ? { about: short(r.about, 220) } : {}) })).filter(r => r.title && /^https?:\/\//.test(r.url)).slice(0, 10),
  };
}
export const cleanTrend = (v: Record<string, unknown>): NonNullable<Check["trend"]> => ({ status: short(v.status, 40), yearChange: typeof v.yearChange === "number" ? v.yearChange : null, rising: texts(v.rising, 8), ...(Array.isArray(v.points) && v.points.length === 24 && v.points.every(n => typeof n === "number" && n >= 0 && n <= 100) ? { points: v.points as number[] } : {}) });

export const cleanPrices = (v: unknown): SitePrices[] => rows(v).map(s => ({
  site: short(s.site, 80), url: short(s.url, 400), closed: s.state === "closed", free: s.free === true, trial: s.trial === true, ask: s.ask === true,
  plans: rows(s.plans).map(p => ({ name: short(p.name, 60), amount: typeof p.amount === "number" && p.amount > 0 && p.amount < 1e8 ? p.amount : 0, currency: ["₹", "$", "€", "£"].includes(String(p.currency)) ? String(p.currency) : "", per: ["month", "year", "week", "day", "once"].includes(String(p.per)) ? String(p.per) : "" })).filter(p => p.amount && p.currency).slice(0, 8),
})).filter(s => s.site && /^https:\/\//.test(s.url)).slice(0, 6);
// One price in words, such as "₹499 a month".
export const planPrice = ({ amount, currency, per }: SitePrices["plans"][number]) => `${currency}${amount.toLocaleString(currency === "₹" ? "en-IN" : "en-US")}${per === "once" ? " once" : per ? ` a ${per}` : ""}`;

export type Found = { words: string; at: string; google?: Check["google"]; trend?: Check["trend"] };
export const cleanFound = (v: unknown): Found[] => rows(v).map(r => ({
  words: short(r.words, 80).toLowerCase(), at: Number.isNaN(Date.parse(short(r.at, 40))) ? new Date().toISOString() : short(r.at, 40),
  ...(r.search && typeof r.search === "object" ? { google: cleanGoogle(r.search as Record<string, unknown>) } : {}),
  ...(r.trend && typeof r.trend === "object" ? { trend: cleanTrend(r.trend as Record<string, unknown>) } : {}),
})).filter(r => r.words && (r.google || r.trend));
