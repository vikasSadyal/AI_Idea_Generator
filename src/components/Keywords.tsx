import type { Idea, KeywordFound } from "@/lib/engine";
import { Card, openPart } from "./ReportParts";

const percent = (n: number) => `${n > 0 ? "+" : ""}${n}%`;
const trendOf = (k: KeywordFound) => (k.trend == null ? "Not read" : k.change != null ? percent(k.change) : k.trend === "OK" ? "No yearly change" : "Few searches");

// The joined result of all keywords, and under it what each one found.
export function Keywords({ idea }: { idea: Idea }) {
  const { check, evidence: e } = idea, list = check?.keywords;
  if (!check || !list || list.length < 2) return null;
  const top = Math.max(1, ...list.map(k => k.sellers ?? 0)), measured = list.filter(k => k.change != null), up = measured.filter(k => k.change! > 0).length, google = list.filter(k => k.paid != null), paid = google.filter(k => k.paid).length;
  const rows = [...list].sort((a, b) => (b.sellers ?? -1) - (a.sellers ?? -1));
  const facts: [string, string][] = [
    [e ? String(e.sellers) : "–", "different sellers on Facebook, each counted once"],
    [google.length ? `${paid} of ${google.length}` : "–", "keywords have ads on Google"],
    [measured.length ? `${up} of ${measured.length}` : "–", "keywords are searched more than a year ago"],
    [String(check.google?.results?.length ?? "–"), "top Google pages, joined from all keywords"],
  ];
  return (
    <section aria-label="Keywords" className="mt-3">
      <Card title={`${list.length} keywords, one result`}>
        <p className="max-w-[80ch] leading-snug">{check.plain ? "AI was busy, so we added plain words to your idea." : "Your idea was searched with these keywords."} The whole report uses all of them together. <button className="font-semibold underline print:hidden" onClick={() => openPart("score")}>Change the keywords</button></p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{facts.map(([n, text], k) => <div key={text} className={`flex flex-col-reverse justify-end rounded-2xl p-4 ${k ? "bg-wash" : "bg-butter"}`}><dt className="mt-1 leading-snug">{text}</dt><dd className="text-3xl font-bold leading-none tabular-nums">{n}</dd></div>)}</dl>
        <div tabIndex={0} role="region" aria-label="What each keyword found" className="mt-4 overflow-x-auto">
          <table className="table min-w-[640px]">
            <thead><tr><th>Keyword</th><th>Sellers on Facebook</th><th className="num">60 days or more</th><th>Ads on Google</th><th className="num">Searches in a year</th></tr></thead>
            <tbody>{rows.map(k => (
              <tr key={k.words}>
                <td className="font-semibold">{k.words}</td>
                <td>{k.sellers == null ? "Not read" : <span className="flex items-center gap-3"><strong className="w-7 text-right tabular-nums">{k.sellers}</strong><span aria-hidden="true" className="h-3 w-full min-w-24 overflow-hidden rounded-full bg-lilac"><i className="block h-full rounded-full bg-[linear-gradient(90deg,var(--bar-a),var(--bar-b))]" style={{ width: `${(k.sellers / top) * 100}%` }} /></span></span>}</td>
                <td className="num">{k.lasting ?? "–"}</td>
                <td>{k.paid == null ? "Not read" : k.paid ? "Yes" : "None seen"}</td>
                <td className="num">{trendOf(k)}</td>
              </tr>))}</tbody>
          </table>
        </div>
        <p className="mt-3 text-base leading-snug">One seller can show up under several keywords, so the rows add up to more than the total. More keywords find more sellers, so the score asks for more of them.</p>
      </Card>
    </section>
  );
}
