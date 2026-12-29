import { Duo } from "@/components/Duo";
import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/Article";
import { COMPARE, CONTACT_URL, PLANS, STEPS } from "@/lib/content";
import { canBuy } from "@/lib/pay";
import { payMode } from "@/lib/razorpay";

export const metadata: Metadata = { title: "Pricing: check an idea from ₹99", description: "Check an idea for ₹99, get a list of top ideas for ₹499, or have it built for ₹19,449." };

const LATER = [
  ["Can I pay now?", "Not with real money yet. We are testing the payment page."],
  ["What can I see before I pay?", "Type your idea and you see how many sellers we found, and the closest subject we have. If we have nothing on it, we tell you that before you pay."],
  ["What do I pay after you build my idea?", "Nothing for development, changes or customisation. If you want us to do SEO and AIO, that is a monthly charge, and we agree the amount with you first."],
  ["Does a strong score mean I will earn?", "No. It shows that sellers keep paying to advertise. You still need to test it with your own customers."],
];

// Real payments are open for this plan. In test mode only the Billing page has buttons.
const open = (plan: string) => payMode() === "live" && canBuy(plan);

export default function Pricing() {
  return (
    <Article title="Check it, find it, or have it built" intro="Three plans, depending on where you are with your idea." here="/pricing" facts={[["₹99", "to check your ideas for 30 days"], ["Once", "is how often you pay"], ["7 days", "to ask for your money back"], ["0", "automatic renewals"]]}>
      <ol className="grid items-stretch gap-6 lg:grid-cols-3">
        {PLANS.map((plan, n) => (
          <li key={plan.name} id={["check", "find", "build"][n]} className={`flex scroll-mt-36 flex-col rounded-lg p-7 ${n === 1 ? "bg-cover text-white shadow-[0_30px_50px_-26px_rgb(0_0_0/.6)] lg:-my-4 lg:py-11" : "raised"}`}>
            <h2 className="text-2xl">{plan.name}</h2>
            <p className={`mt-3 flex h-16 items-end font-bold leading-none [font-stretch:76%] text-7xl ${n === 1 ? "text-accent" : "text-brand"}`}>{plan.price}</p>
            <p className="mt-4 text-lg">{plan.text}</p>
            <ul className="mb-7 mt-5 grid gap-2.5">
              {plan.points.map(text => (
                <li key={text} className="grid grid-cols-[24px_1fr] gap-2.5">
                  <svg viewBox="0 0 20 20" className="mt-0.5 size-[22px] rounded-full bg-accent p-1 text-night" fill="none" stroke="currentColor" strokeWidth="2.8" aria-hidden="true"><path d="m4 10.5 4 4 8-9" /></svg>{text}
                </li>
              ))}
            </ul>
            {plan.later.length > 0 && (
              <div className={`mb-7 border-t pt-4 ${n === 1 ? "border-white/30" : "border-line"}`}>
                <h3 className="text-lg">Ready before payments open</h3>
                <ul className={`mt-2 grid gap-1.5 ${n === 1 ? "text-white" : "text-soft"}`}>{plan.later.map(text => <li key={text} className="grid grid-cols-[14px_1fr] gap-2"><span aria-hidden="true" className="mt-2 size-1.5 rounded-full bg-accent outline outline-night/40" />{text}</li>)}</ul>
              </div>
            )}
            <div className="mt-auto">
              {n < 2 || open(plan.name) ? <Link href={open(plan.name) ? "/app/billing" : "/app/ideas"} className="btn btn-accent btn-lg w-full">{open(plan.name) ? `Buy for ${plan.price}` : "Try an idea first"}</Link>
                : CONTACT_URL ? <a href={CONTACT_URL} className="btn btn-main btn-lg w-full">Tell us your idea</a>
                : <p className="rounded-md bg-tint px-4 pb-3 pt-4 text-center font-semibold">Enquiries open soon</p>}
              {n < 2 && <p className={`mt-2 text-center ${n === 1 ? "text-white" : "text-soft"}`}>{open(plan.name) ? "For 30 days, paid once" : "For 30 days, paid once"}</p>}
            </div>
          </li>
        ))}
      </ol>
      <section className="mt-14 rounded-2xl bg-paper p-6 lift md:p-9">
        <h2 className="text-4xl [font-stretch:80%]"><Duo>The 6 steps for a complete idea</Duo></h2>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{STEPS.map((step, n) => <li key={step} className="flex items-center gap-4 raised rounded-lg bg-paper px-5 py-4 text-xl font-semibold"><span className="text-4xl font-bold leading-none text-brand [font-stretch:76%]">{n + 1}</span>{step}</li>)}</ol>
      </section>

      <section id="compare" className="mt-14 scroll-mt-36">
        <h2 className="text-4xl [font-stretch:80%]"><Duo>Price per idea, next to other idea checkers</Duo></h2>
        <p className="mt-2 text-lg text-soft">Read from each company&apos;s own pricing page on {COMPARE.date}. Their prices are in US dollars and can change, so check before you buy. The products differ, so compare what you get as well as the price.</p>
        <div tabIndex={0} role="region" aria-label="Price comparison" className="mt-6 overflow-x-auto rounded-xl bg-paper p-3 lift">
          <table className="table min-w-[720px] text-lg!">
            <thead><tr><th>Tool</th><th>How you pay</th><th>Price</th><th>What you get</th></tr></thead>
            <tbody>
              <tr className="bg-[color-mix(in_srgb,var(--color-accent)_22%,white)] font-semibold"><td>AI Idea Generator</td><td>{PLANS.some(p => open(p.name)) ? "Paid once, for 30 days" : "Paid once, for 30 days"}</td><td>₹99, ₹499 or ₹19,449</td><td>Check one idea, get ideas and 2 full plans, or have it built</td></tr>
              {COMPARE.rows.map(([name, how, price, what, url]) => <tr key={name}><td><a href={url} rel="nofollow noopener" className="font-semibold underline">{name}</a></td><td>{how}</td><td>{price}</td><td>{what}</td></tr>)}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="mb-6 text-4xl [font-stretch:80%]"><Duo>Before you choose</Duo></h2>
        <dl className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">{LATER.map(([q, a], n) => [q, n === 0 && PLANS.some(p => open(p.name)) ? "Yes, with UPI, cards or net banking through Razorpay. You pay once for 30 days, and it never renews by itself." : a]).map(([q, a]) => <div key={q} className="raised rounded-xl p-6"><dt className="text-2xl font-bold leading-tight [font-stretch:88%]">{q}</dt><dd className="mt-2 text-lg text-soft">{a}</dd></div>)}</dl>
      </section>
    </Article>
  );
}
