import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/Logo";
import { Missing } from "@/components/Missing";

export const metadata: Metadata = { title: "Page not found" };

// For an address that has no page at all. Next sends this file along with every page, so it has a plain header and no big parts.
export default function NotFound() {
  return <div className="slant"><header className="px-5 pt-5"><Link href="/" className="mx-auto flex w-fit rounded-full bg-cover px-6 py-2.5 text-white"><Brand dark /></Link></header><Missing /></div>;
}
