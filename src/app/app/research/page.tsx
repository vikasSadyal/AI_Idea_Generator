"use client";

import { useState } from "react";
import { ImportBox } from "@/components/ImportBox";
import { ScanList } from "@/components/ScanList";
import { usePages } from "@/components/Pages";
import { ScoreDial } from "@/components/DashCharts";
import { SUN } from "@/components/Tiles";
import { useStart } from "@/components/IdeaInput";
import { EXAMPLES } from "@/lib/content";
import { useStore } from "@/lib/store";

const [best, ...rest] = [...EXAMPLES].sort((a, b) => b.score - a.score);

export default function Research() {
  const { workspace } = useStore();
  const start = useStart();
  const [search, setSearch] = useState("");
  const rows = workspace.keywords.filter(k => k.keyword.includes(search.trim().toLowerCase()));
  const pages = usePages(rows);
  return (
    <>
      <div className="mb-3 grid gap-3 lg:grid-cols-3">
        <section className={`flex flex-wrap items-center gap-x-8 gap-y-4 rounded-2xl p-5 lift-sm lg:col-span-2 ${SUN}`}>
          <div className="w-44 max-sm:mx-auto"><ScoreDial score={best.score} /></div>
          <div className="min-w-0 flex-1 basis-64"><p>Best score of our six</p><h2 className="mt-1 text-3xl leading-tight">{best.title}</h2><p className="mb-4 mt-2">{best.lasting} of {best.sellers} sellers kept an ad running for 60 days or more. They usually start at ₹{best.price}.</p><button className="btn btn-main" onClick={() => start(best.title)}>Check this idea</button></div>
        </section>
        <section className="flex flex-col rounded-2xl bg-paper p-5 lift-sm">
          <h2 className="text-xl">Have your own idea?</h2>
          <p className="mt-1 text-soft">Type it in your own words. The check takes a few seconds.</p>
          <form action={data => start(String(data.get("own") ?? ""))} className="mt-auto grid gap-2 pt-4"><input name="own" aria-label="Your own idea" required maxLength={200} autoComplete="off" placeholder="Tiffin service for students" className="field w-full" /><button className="btn btn-main">Check it</button></form>
        </section>
      </div>
      <ul className="mb-3 grid gap-3 md:grid-cols-2 xl:grid-cols-5">{rest.map(x => (
        <li key={x.id} className="flex flex-col rounded-2xl bg-paper p-4 lift-sm">
          <ScoreDial score={x.score} small /><h2 className="mt-3 text-lg leading-tight">{x.title}</h2><p className="mb-4 mt-1 text-soft">Usual price ₹{x.price}</p>
          <button className="btn mt-auto w-full" aria-label={`Check this idea: ${x.title}`} onClick={() => start(x.title)}>Check this idea</button></li>))}</ul>
      <div className="grid items-start gap-3 lg:grid-cols-[3fr_2fr]"><ScanList /><ImportBox /></div>
      {workspace.keywords.length > 0 && (
        <section className="mt-9">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl">Keywords <span className="font-normal text-soft">({rows.length})</span></h2>
            <input type="search" aria-label="Search keywords" placeholder="Search keywords" className="field" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="sheet max-h-[70dvh] overflow-auto">
            <table className="table">
              <thead><tr><th>Keyword</th><th>Country</th><th className="num">Evidence</th><th className="num">Related sellers</th><th className="num">Past 60 days</th><th className="num">Longest ad (days)</th><th className="num">Typical price</th><th className="num">All Facebook ads</th></tr></thead>
              <tbody>
                {pages.rows.map(k => (
                  <tr key={`${k.keyword}|${k.country}`}>
                    <td className="font-semibold">{k.keyword}</td><td>{k.country}</td><td className="num font-bold">{k.score}</td><td className="num">{k.sellers}</td>
                    <td className={`num ${k.lasting >= 5 ? "font-bold text-ink" : ""}`}>{k.lasting}</td><td className="num">{k.oldest}</td><td className="num">{k.price ? `₹${k.price}` : ""}</td><td className="num">{k.facebookAds}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <p className="p-8 text-center text-soft">No keywords match &quot;{search}&quot;.</p>}
          </div>
          {pages.bar}
        </section>
      )}
    </>
  );
}
