import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { AuthScreen } from "@/components/AuthScreen";
import { userId } from "@/lib/account";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };
export const instant = false;

export default async function Page() {
  if (!(await userId())) redirect("/forgot-password?problem=link");
  return <AuthScreen title="Choose a new password"><AuthForm mode="new" /></AuthScreen>;
}
