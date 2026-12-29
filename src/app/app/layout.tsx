import type { Metadata } from "next";
import { Suspense } from "react";
import { AddExtension } from "@/components/AddExtension";
import { Shell } from "@/components/Shell";
import { SignInPopup } from "@/components/SignInPopup";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return <Suspense><Shell area="user">{children}</Shell><SignInPopup /><AddExtension /></Suspense>;
}
