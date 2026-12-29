import Link from "next/link";
import { connection } from "next/server";
import { OpenAs } from "@/components/OpenAs";
import { isId, oneAccount } from "@/lib/accounts";
import { requireAdmin } from "@/lib/admin";
import { changeDesk } from "@/lib/deskfile";

export const instant = false;

// Opens a user's dashboard for the admin, in this tab only, and writes down that it was opened.
export default async function OpenPage({ searchParams }: { searchParams: Promise<{ user?: string }> }) {
  await requireAdmin();
  await connection();
  const id = String((await searchParams).user ?? ""), who = isId(id) ? await oneAccount(id) : null;
  if (!who || "problem" in who) return <p>This account couldn&apos;t be opened. <Link href="/admin/users" className="font-semibold underline">Back to Users</Link></p>;
  await changeDesk(desk => { desk.opened = [{ at: new Date().toISOString(), who: who.email || who.id }, ...desk.opened].slice(0, 200); });
  return <OpenAs who={{ id: who.id, email: who.email, name: who.name, photo: who.photo }} />;
}
