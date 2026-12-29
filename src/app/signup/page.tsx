import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { AuthScreen } from "@/components/AuthScreen";
import { userId } from "@/lib/account";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };
export const instant = false;

export default async function Page({ searchParams }: PageProps<"/signup">) {
  const { problem } = await searchParams;
  if (await userId()) redirect("/app");
  return <AuthScreen title="Create an account" intro="An account is free. It keeps your ideas on all your devices."><AuthForm mode="signup" problem={String(problem ?? "")} /></AuthScreen>;
}
