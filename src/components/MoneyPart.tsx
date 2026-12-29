"use client";

import type { Idea } from "@/lib/engine";
import { moneyPlan, rupees } from "@/lib/report";
import { changeIdea } from "@/lib/store";
import { Card, NumberBox, PriceBox } from "./ReportParts";

// The money numbers, used in the idea report and in the financial plan.
export function MoneyPart({ idea }: { idea: Idea }) {
  const plan = moneyPlan(idea), peak = plan ? Math.max(1, ...plan.year.map(Math.abs)) : 1;
  const m = idea.money ?? { cost: 0, ad: 0, orders: 1, customers: 0, fixed: 0, start: 0 };
  const save = (change: Partial<typeof m>) => changeIdea(idea.id, { money: { ...m, ...change } });
  return (
    <>
        <Card title="The numbers"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <PriceBox idea={idea} />
          <NumberBox label="Your cost for one order" unit="₹" value={m.cost} onChange={cost => save({ cost })} />
          <NumberBox label="Ad cost for one customer" unit="₹" value={m.ad} onChange={ad => save({ ad })} />
          <NumberBox label="Orders from each customer" value={m.orders} onChange={orders => save({ orders })} />
          <NumberBox label="New customers a month" value={m.customers} onChange={customers => save({ customers })} />
          <NumberBox label="Fixed costs a month" unit="₹" value={m.fixed} onChange={fixed => save({ fixed })} />
          <NumberBox label="Money to start" unit="₹" value={m.start} onChange={start => save({ start })} />
        </div>{idea.paid > 0 && idea.spend > 0 && <p className="mt-4 text-soft">In your test, one paid order cost {rupees(idea.spend / idea.paid)} in ads.</p>}</Card>
        {plan ? <>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">{[["You keep per customer", rupees(plan.each)], ["Customer worth, against ad cost", `${plan.ratio.toFixed(1)} times`], ["Customers a month to break even", plan.needed ?? "Never"], ["Money back after", plan.payback ? `${plan.payback} ${plan.payback === 1 ? "month" : "months"}` : "Never"]].map(([name, n]) => <Card key={name}><p className="text-soft">{name}</p><p className="text-3xl font-bold">{n}</p></Card>)}</div>
          <Card title="Your first 12 months">
            <div role="img" aria-label={plan.year.map((n, k) => `Month ${k + 1}: ${rupees(n)}`).join("; ")} className="grid h-60 grid-cols-12 gap-1.5">
              {plan.year.map((n, k) => <span key={k} title={`Month ${k + 1}: ${rupees(n)}`} className="grid grid-rows-2"><span className="flex items-end border-b border-line">{n > 0 && <span className="column bar-strong mx-auto block w-full max-w-10" style={{ height: `${(n / peak) * 100}%` }} />}</span><span>{n < 0 && <span className="mx-auto block w-full max-w-10 rounded-b-[10px] bg-cover" style={{ height: `${(-n / peak) * 100}%` }} />}</span></span>)}
            </div>
            <p className="mt-3 flex justify-between text-base"><span>Month 1: {rupees(plan.year[0])}</span><span>Month 12: {rupees(plan.year[11])}</span></p>
            <p className="mt-1 text-base text-soft">Total money, if every month is the same. Yellow is profit, dark is money not yet earned back.</p>
          </Card>
          <Card title="What if your numbers are wrong?"><div className="overflow-x-auto"><table className="table"><thead><tr><th>Case</th><th className="num">Ad cost</th><th className="num">Customer worth</th><th className="num">Times</th></tr></thead><tbody>{plan.cases.map(c => <tr key={c.name}><td><strong className="font-semibold">{c.name}</strong><span className="block text-soft">{c.why}</span></td><td className="num">{rupees(c.ad)}</td><td className="num">{rupees(c.value)}</td><td className="num">{c.ratio.toFixed(1)}</td></tr>)}</tbody></table></div><p className="mt-3 text-soft">Plan for the first row. Below 1, you lose money on every customer.</p></Card>
        </> : <Card><p>Add at least your price and the ad cost for one customer to see your profit.</p></Card>}
    </>
  );
}
