import { PLANS } from "./content";

// Messages, customers, payments and settings. Shared by the user's dashboard and the admin pages.
export const KINDS = { feature: "Suggest a feature", problem: "Report a problem", rating: "Rate AI Idea Generator", question: "Ask a question" } as const;
export type Kind = keyof typeof KINDS;
export type Note = { from: "user" | "admin"; text: string; at: string };
export type Ticket = {
  id: string; kind: Kind; stars: number; open: boolean; at: string; notes: Note[];
  device: string; extension: boolean;
  userNew: boolean; adminNew: boolean; // there is something this side hasn't read
};
export type StoredTicket = Ticket & { owner: string }; // owner is a hash of the browser's secret key
export type Customer = { id: string; name: string; contact: string; plan: string; since: string; until: string; active: boolean; user?: string }; // user: their login, when they paid online
export type PayStatus = "Waiting" | "Paid" | "Refunded" | "Cancelled";
export type Payment = { id: string; customer: string; name: string; plan: string; amount: number; what: string; days: number; status: PayStatus; at: string; paidAt: string; number?: string; test?: boolean }; // number: the payment at Razorpay
export type DeskSettings = { notice: string; messages: boolean; checks: boolean };
export type Desk = { tickets: StoredTicket[]; customers: Customer[]; payments: Payment[]; settings: DeskSettings; opened: { at: string; who: string }[] }; // opened: accounts an admin looked at, newest first

export const emptyDesk: Desk = { tickets: [], customers: [], payments: [], settings: { notice: "", messages: true, checks: true }, opened: [] };
export const MOST = 2000; // letters in one message
export const priceOf = (plan: string) => Number((PLANS.find(p => p.name === plan)?.price ?? "0").replace(/\D/g, ""));
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
