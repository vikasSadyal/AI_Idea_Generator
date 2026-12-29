import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { AuthScreen } from "@/components/AuthScreen";

export const metadata: Metadata = { title: "Forgot your password?", robots: { index: false } };
export const instant = false;

export default async function Page({ searchParams }: PageProps<"/forgot-password">) {
  const { problem } = await searchParams;
  return <AuthScreen title="Forgot your password?" intro="Type your email and we'll send you a link to choose a new one."><AuthForm mode="forgot" problem={String(problem ?? "")} /></AuthScreen>;
}
