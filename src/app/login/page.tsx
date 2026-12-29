import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { AuthScreen } from "@/components/AuthScreen";
import { userId } from "@/lib/account";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };
export const instant = false;

export default async function Page({ searchParams }: PageProps<"/login">) {
  const { problem } = await searchParams;
  if (await userId()) redirect("/app");
  return <AuthScreen title="Log in" intro="Go on with the full scan and AI research."><AuthForm mode="login" problem={String(problem ?? "")} /></AuthScreen>;
}
