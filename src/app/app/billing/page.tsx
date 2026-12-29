import type { Metadata } from "next";
import { BillingPlans } from "@/components/BillingPlans";

export const metadata: Metadata = { title: "Billing" };

export default function Billing() { return <BillingPlans />; }
