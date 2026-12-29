import { AdminKeywords } from "@/components/AdminKeywords";
import { requireAdmin } from "@/lib/admin";

export const instant = false;

export default async function Page() {
  await requireAdmin();
  return <AdminKeywords />;
}
