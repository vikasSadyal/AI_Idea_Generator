// The free calculators. Each one is a few inputs and a formula; one page and one component draw them all.
type Unit = "₹" | "%" | "months" | "";
export type Input = { id: string; label: string; value: number; unit: Unit };
export type Result = { label: string; value: number | string | null; unit?: Unit | "x"; main?: true };
export type Calculator = {
  slug: string; name: string; title?: string; icon: string; // title: the words people search for, when "name calculator" isn't clear
  summary: string; group: "Before you start" | "While you sell" | "Market and money";
  inputs: Input[]; formula: string; tip: string; run: (v: Record<string, number>) => Result[];
};
const div = (a: number, b: number) => (b > 0 ? a / b : null);

export const CALCULATORS: Calculator[] = [
  {
    slug: "startup-cost", name: "Startup cost", title: "Startup cost calculator for India", icon: "rupee", group: "Before you start", summary: "Add up what you need before the first sale.",
    inputs: [{ id: "tools", label: "Tools and equipment", value: 15000, unit: "₹" }, { id: "stock", label: "First stock or samples", value: 5000, unit: "₹" }, { id: "legal", label: "Registration and licences", value: 3000, unit: "₹" }, { id: "ads", label: "First ads", value: 2000, unit: "₹" }, { id: "monthly", label: "Costs every month", value: 8000, unit: "₹" }, { id: "months", label: "Months to keep going without sales", value: 3, unit: "months" }],
    formula: "One-time costs + monthly costs × months to keep going", tip: "People often forget the months before sales start. Three months is a careful starting point; use more if your customers decide slowly.",
    run: v => { const once = v.tools + v.stock + v.legal + v.ads; return [{ label: "Money you need", value: once + v.monthly * v.months, unit: "₹", main: true }, { label: "One-time costs", value: once, unit: "₹" }, { label: "Kept for the first months", value: v.monthly * v.months, unit: "₹" }]; },
  },
  {
    slug: "break-even", name: "Break-even", icon: "bars", group: "Before you start", summary: "See how many sales cover your costs.",
    inputs: [{ id: "fixed", label: "Fixed costs a month", value: 10000, unit: "₹" }, { id: "price", label: "Price of one sale", value: 399, unit: "₹" }, { id: "cost", label: "Cost of one sale", value: 120, unit: "₹" }],
    formula: "Fixed costs ÷ (price − cost of one sale)", tip: "Include payment fees, delivery and the ads needed for one sale in its cost. Leaving out ads makes the number look far too easy.",
    run: v => { const left = v.price - v.cost, sales = div(v.fixed, left); return [{ label: "Sales you need a month", value: sales === null ? "Your price must be higher than your cost" : Math.ceil(sales), main: true }, { label: "Sales a day", value: sales === null ? null : Math.ceil(Math.ceil(sales) / 30) }, { label: "You keep from each sale", value: left, unit: "₹" }, { label: "Money coming in at that point", value: sales === null ? null : Math.ceil(sales) * v.price, unit: "₹" }]; },
  },
  {
    slug: "runway", name: "Runway", title: "Startup runway calculator", icon: "clock", group: "Before you start", summary: "See how long your money will last.",
    inputs: [{ id: "cash", label: "Money you have now", value: 100000, unit: "₹" }, { id: "out", label: "Money going out a month", value: 18000, unit: "₹" }, { id: "in", label: "Money coming in a month", value: 6000, unit: "₹" }],
    formula: "Money you have ÷ (money going out − money coming in)", tip: "Decide what you will change while you still have six months left. Later than that, there is little time for a new plan to work.",
    run: v => { const loss = v.out - v.in, months = div(v.cash, loss); return [{ label: "Your money lasts", value: months === null ? "You aren't losing money" : Math.floor(months * 10) / 10, unit: "months", main: true }, { label: "Lost each month", value: Math.max(0, loss), unit: "₹" }]; },
  },
  {
    slug: "roi", name: "Return on investment", title: "ROI calculator", icon: "trend", group: "While you sell", summary: "Find out if money you spent came back.",
    inputs: [{ id: "spent", label: "Money spent", value: 5000, unit: "₹" }, { id: "back", label: "Money that came back", value: 8000, unit: "₹" }],
    formula: "(money back − money spent) ÷ money spent × 100", tip: "Use the money you kept after costs, not total sales. ₹8,000 of sales with ₹4,000 of product cost is ₹4,000 back.",
    run: v => { const r = div(v.back - v.spent, v.spent); return [{ label: "Return", value: r === null ? null : Math.round(r * 1000) / 10, unit: "%", main: true }, { label: v.back >= v.spent ? "Profit" : "Loss", value: Math.abs(v.back - v.spent), unit: "₹" }]; },
  },
  {
    slug: "customer-cost", name: "Customer cost (CAC)", icon: "people", group: "While you sell", summary: "Work out what each new customer costs you.",
    inputs: [{ id: "ads", label: "Spent on ads", value: 2000, unit: "₹" }, { id: "other", label: "Other selling costs", value: 500, unit: "₹" }, { id: "customers", label: "New paying customers", value: 8, unit: "" }],
    formula: "(ads + other selling costs) ÷ new paying customers", tip: "Count people who paid, not people who asked. Enquiries make an ad look better than it is.",
    run: v => [{ label: "Cost of one customer", value: div(v.ads + v.other, v.customers), unit: "₹", main: true }, { label: "Total spent", value: v.ads + v.other, unit: "₹" }],
  },
  {
    slug: "customer-value", name: "Customer value (LTV)", icon: "heart", group: "While you sell", summary: "Estimate what one customer is worth over time.",
    inputs: [{ id: "order", label: "Average order", value: 399, unit: "₹" }, { id: "orders", label: "Orders a month", value: 1, unit: "" }, { id: "margin", label: "Share you keep after costs", value: 60, unit: "%" }, { id: "months", label: "Months they stay", value: 6, unit: "months" }, { id: "cac", label: "Cost of one customer", value: 312, unit: "₹" }],
    formula: "Order × orders a month × share you keep × months they stay", tip: "A common rule of thumb is a customer value of at least 3 times the customer cost. Until you have real repeat orders, set the months low.",
    run: v => { const ltv = v.order * v.orders * v.margin / 100 * v.months, ratio = div(ltv, v.cac); return [{ label: "Value of one customer", value: ltv, unit: "₹", main: true }, { label: "Compared with their cost", value: ratio === null ? null : Math.round(ratio * 10) / 10, unit: "x" }]; },
  },
  {
    slug: "market-size", name: "Market size (TAM, SAM, SOM)", icon: "globe", group: "Market and money", summary: "Go from everyone to the people you can really reach.",
    inputs: [{ id: "people", label: "People who have this need", value: 1000000, unit: "" }, { id: "fit", label: "Share your offer suits", value: 20, unit: "%" }, { id: "reach", label: "Share of those you can win", value: 1, unit: "%" }, { id: "price", label: "What one customer pays a year", value: 399, unit: "₹" }],
    formula: "TAM = people × yearly price. SAM = TAM × share it suits. SOM = SAM × share you can win", tip: "The last number matters most. Start from customers you can name and reach, not from one percent of a huge country.",
    run: v => { const tam = v.people * v.price, sam = tam * v.fit / 100, som = sam * v.reach / 100; return [{ label: "SOM: sales you could win in a year", value: som, unit: "₹", main: true }, { label: "SAM: the part your offer suits", value: sam, unit: "₹" }, { label: "TAM: the whole market", value: tam, unit: "₹" }, { label: "Customers you would need", value: Math.round(v.people * v.fit * v.reach / 10000) }]; },
  },
  {
    slug: "funding", name: "Funding need", title: "Startup funding calculator", icon: "wallet", group: "Market and money", summary: "Work out how much money to raise or save.",
    inputs: [{ id: "once", label: "One-time costs", value: 50000, unit: "₹" }, { id: "out", label: "Costs a month", value: 40000, unit: "₹" }, { id: "in", label: "Sales you expect a month", value: 10000, unit: "₹" }, { id: "months", label: "Months to cover", value: 12, unit: "months" }, { id: "extra", label: "Extra for surprises", value: 20, unit: "%" }],
    formula: "(one-time costs + monthly gap × months) + extra for surprises", tip: "Test with a small amount first. Money raised before the first paid orders is the most expensive money you will ever take.",
    run: v => { const base = v.once + Math.max(0, v.out - v.in) * v.months; return [{ label: "Money to raise or save", value: base * (1 + v.extra / 100), unit: "₹", main: true }, { label: "Gap each month", value: Math.max(0, v.out - v.in), unit: "₹" }, { label: "Kept for surprises", value: base * v.extra / 100, unit: "₹" }]; },
  },
  {
    slug: "equity", name: "Equity split", title: "Startup equity calculator", icon: "pie", group: "Market and money", summary: "See what you still own after an investment.",
    inputs: [{ id: "raise", label: "Money invested", value: 1000000, unit: "₹" }, { id: "before", label: "Business value before it", value: 4000000, unit: "₹" }, { id: "own", label: "Your share now", value: 100, unit: "%" }],
    formula: "Investor's share = investment ÷ (value before + investment)", tip: "Every new round makes your share smaller again. Ask a lawyer to read any agreement before you sign it.",
    run: v => { const share = div(v.raise, v.before + v.raise); return [{ label: "Your share afterwards", value: share === null ? null : Math.round(v.own * (1 - share) * 10) / 10, unit: "%", main: true }, { label: "Investor's share", value: share === null ? null : Math.round(share * 1000) / 10, unit: "%" }, { label: "Business value after it", value: v.before + v.raise, unit: "₹" }]; },
  },
  {
    slug: "valuation", name: "Valuation", title: "Business valuation calculator", icon: "scale", group: "Market and money", summary: "Get a rough range for what a business is worth.",
    inputs: [{ id: "profit", label: "Profit a year", value: 600000, unit: "₹" }, { id: "low", label: "Low multiple", value: 2, unit: "" }, { id: "high", label: "High multiple", value: 4, unit: "" }],
    formula: "Yearly profit × a multiple", tip: "The multiple is a judgement, not a fact. Steady repeat customers push it up; depending on one person or one client pulls it down.",
    run: v => [{ label: "Middle of the range", value: v.profit * (v.low + v.high) / 2, unit: "₹", main: true }, { label: "Low end", value: v.profit * Math.min(v.low, v.high), unit: "₹" }, { label: "High end", value: v.profit * Math.max(v.low, v.high), unit: "₹" }],
  },
];

const plain = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: Math.abs(n) < 100 ? 1 : 0 });
export function show({ value, unit }: Result) {
  if (value === null || (typeof value === "number" && !Number.isFinite(value))) return "–";
  if (typeof value === "string") return value;
  if (unit === "₹") return `${value < 0 ? "−" : ""}₹${plain(Math.abs(value))}`;
  return `${plain(value)}${unit === "%" ? "%" : unit === "x" ? " times" : unit ? ` ${unit}` : ""}`;
}
