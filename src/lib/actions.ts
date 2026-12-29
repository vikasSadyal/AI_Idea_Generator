"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "./admin";
import { MOST, priceOf, type Customer, type Desk, type Payment } from "./desk";
import { addDays, changeDesk, newId } from "./deskfile";
import { markError } from "./errorlog";
import { dayOf } from "./eventlog";
import { PLANS } from "./content";

const words = (data: FormData, name: string, most: number) => String(data.get(name) ?? "").trim().slice(0, most);
const whole = (data: FormData, name: string, most: number) => { const n = Math.floor(Number(data.get(name))); return Number.isFinite(n) ? Math.min(most, Math.max(0, n)) : 0; };
function ask(desk: Desk, customer: Customer, amount: number, what: string, days: number) {
  const payment: Payment = { id: newId(), customer: customer.id, name: customer.name, plan: customer.plan, amount, what, days, status: "Waiting", at: new Date().toISOString(), paidAt: "" };
  desk.payments.push(payment);
  return payment;
}
function paid(desk: Desk, payment: Payment) {
  payment.status = "Paid"; payment.paidAt = new Date().toISOString();
  const customer = desk.customers.find(c => c.id === payment.customer);
  if (customer && payment.days) addDays(customer, payment.days);
}

// Every button in the admin pages comes here. "do" says which one was pressed.
export async function admin(data: FormData) {
  await requireAdmin();
  const what = words(data, "do", 20), id = words(data, "id", 20), at = new Date().toISOString();
  const mark = ({ "error-fixed": "fixed", "error-again": "again", "error-delete": "delete" } as const)[what];
  if (mark) { await markError(id, mark); refresh(); return; }
  await changeDesk(desk => {
    const ticket = desk.tickets.find(t => t.id === id), customer = desk.customers.find(c => c.id === id), payment = desk.payments.find(p => p.id === id);
    const plan = words(data, "plan", 40), known = PLANS.some(p => p.name === plan);
    if (what === "settings") desk.settings = { notice: words(data, "notice", 300), messages: data.get("messages") === "on", checks: data.get("checks") === "on" };
    if (ticket) {
      const text = words(data, "text", MOST);
      if (what === "reply" && text && ticket.open) { ticket.notes.push({ from: "admin", text, at }); ticket.userNew = true; ticket.adminNew = false; }
      if (what === "close") { ticket.open = false; ticket.adminNew = false; }
      if (what === "reopen") ticket.open = true;
      if (what === "read") ticket.adminNew = false;
    }
    if (what === "add" && known && words(data, "name", 80)) {
      const added: Customer = { id: newId(), name: words(data, "name", 80), contact: words(data, "contact", 120), plan, since: dayOf(at), until: "", active: true };
      desk.customers.push(added);
      const first = ask(desk, added, priceOf(plan), "First payment", 30);
      if (data.get("paid") === "on") paid(desk, first);
    }
    if (customer) {
      if (what === "extend") addDays(customer, whole(data, "days", 3650));
      if (what === "renew") ask(desk, customer, priceOf(customer.plan), "Renewal", 30);
      if (what === "plan" && known && plan !== customer.plan) {
        customer.plan = plan;
        const amount = whole(data, "amount", 10_000_000);
        if (amount) ask(desk, customer, amount, "Plan change", 0);
      }
      if (what === "pause") customer.active = !customer.active;
      if (what === "delete") desk.customers = desk.customers.filter(c => c !== customer);
    }
    if (payment) {
      if (what === "paid" && payment.status === "Waiting") paid(desk, payment);
      if (what === "cancel" && payment.status === "Waiting") payment.status = "Cancelled";
      if (what === "refund" && payment.status === "Paid") payment.status = "Refunded";
    }
  });
  refresh();
}
