import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { Logo } from "@/components/Logo";
import { adminSetup, isAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };
export const instant = false;

// Only for the owner. Users log in at /login.
export default async function AdminLogin() {
  await connection();
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center bg-night p-5">
      <div className="w-full max-w-md rounded-2xl bg-paper p-8">
        <Logo className="size-14" />
        <h1 className="mt-4 text-4xl">Admin login</h1>
        {adminSetup() === "on" ? <AdminLoginForm /> : <p className="mt-3">Not ready yet. Set <strong>ADMIN_EMAIL</strong> and <strong>ADMIN_PASSWORD</strong> (10 letters or more) in <strong>site/.env.local</strong>, then reload this page.</p>}
      </div>
    </main>
  );
}
