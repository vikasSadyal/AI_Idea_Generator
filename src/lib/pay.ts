import "server-only";
import { accountsOn, type Person } from "./account";
import { PLANS } from "./content";
import { priceOf, type Customer, type Desk } from "./desk";
import { addDays, changeDesk, newId, readDesk } from "./deskfile";
import { dayOf } from "./eventlog";
import { capture, keysReady, makeOrder, payMode, payReady, readOrder, readPayment } from "./razorpay";

// Buying a plan online. The order carries who buys what, so a payment can be finished from Razorpay's answer alone.
export const DAYS = 30;
const OURS = "ai-idea-generator"; // the same Razorpay account can serve other websites
// A plan with something still in "later" isn't sold for real money.
export const forSale = (plan: string) => { const n = PLANS.findIndex(p => p.name === plan); return keysReady() && n >= 0 && (payMode() === "test" || !PLANS[n].later.length); };
export const canBuy = async (plan: string) => forSale(plan) && await payReady();

const mine = (desk: Desk, user: string) => desk.customers.find(c => c.user === user);
const running = (c?: Customer) => Boolean(c && c.active && c.until >= dayOf(new Date()));
export async function myPlan(user: string) {
  const desk = await readDesk(), customer = mine(desk, user);
  return {
    plan: customer && running(customer) ? { name: customer.plan, until: customer.until } : null,
    payments: desk.payments.filter(p => customer && p.customer === customer.id && p.status !== "Waiting" && p.status !== "Cancelled").reverse().slice(0, 50)
      .map(({ id, plan, amount, status, paidAt, number, test }) => ({ id, plan, amount, status, at: paidAt, number: number ?? "", test: Boolean(test) })),
  };
}

// The full result and AI writing need a running plan. While the first plan can't be bought, everything stays open, so nobody is shut out.
export const lockOn = async () => accountsOn && await canBuy(PLANS[0].name);
export const locked = async (user: string | null) => await lockOn() && !(user && (await myPlan(user)).plan);

export async function startPay(person: Person, plan: string): Promise<{ error: string } | { order: string; amount: number }> {
  if (!await canBuy(plan)) return { error: "This plan can't be bought online yet." };
  const now = mine(await readDesk(), person.id);
  if (now && !now.active) return { error: "Your account is paused. Write to us on the Help page first." };
  if (now && running(now) && priceOf(now.plan) > priceOf(plan)) return { error: `You already have "${now.plan}", which includes this plan.` };
  const order = await makeOrder(priceOf(plan), { site: OURS, user: person.id, plan, name: person.name.slice(0, 80), email: person.email.slice(0, 120) });
  return { order: order.id, amount: order.amount };
}

// Gives the plan once the money is really there. It asks Razorpay instead of trusting the browser, and doing it twice changes nothing.
export async function finishPay(paymentId: string): Promise<"done" | "not ours" | "not paid"> {
  let payment = await readPayment(paymentId);
  if (!payment.order_id) return "not ours";
  const order = await readOrder(payment.order_id), notes: Record<string, string> = Array.isArray(order.notes) ? {} : order.notes;
  if (notes.site !== OURS || !notes.user || !PLANS.some(p => p.name === notes.plan)) return "not ours";
  if (payment.amount !== order.amount || payment.currency !== "INR") return "not paid";
  if (payment.status === "authorized") payment = await capture(payment).catch(() => readPayment(paymentId)); // the webhook may have been quicker
  if (payment.status !== "captured") return "not paid";
  const at = new Date().toISOString(), today = dayOf(at), { user, plan } = notes, amount = payment.amount / 100;
  await changeDesk(desk => {
    if (desk.payments.some(p => p.number === payment.id)) return;
    let customer = mine(desk, user);
    const first = !customer, same = customer?.plan === plan;
    if (!customer) desk.customers.push(customer = { id: newId(), user, name: notes.name || notes.email || "No name", contact: notes.email ?? "", plan, since: today, until: "", active: true });
    if (!same) { customer.plan = plan; customer.until = ""; } // a new plan starts today
    addDays(customer, DAYS);
    desk.payments.push({ id: newId(), customer: customer.id, name: customer.name, plan, amount, what: first ? "First payment" : same ? "Renewal" : "Plan change", days: DAYS, status: "Paid", at, paidAt: at, number: payment.id, ...(payMode() === "test" && { test: true }) });
  });
  return "done";
}
export const markRefunded = (paymentId: string) => changeDesk(desk => { const payment = desk.payments.find(p => p.number === paymentId); if (payment) payment.status = "Refunded"; });
