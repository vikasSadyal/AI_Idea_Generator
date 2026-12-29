import { connection } from "next/server";
import { CARD } from "@/components/AdminParts";
import { SendButton } from "@/components/SendButton";
import { admin } from "@/lib/actions";
import { requireAdmin } from "@/lib/admin";
import { readDesk } from "@/lib/deskfile";

export const instant = false; // always read fresh, so opening it can take a moment

export default async function AdminSettings() {
  await requireAdmin();
  await connection();
  const { settings } = await readDesk();
  const box = (name: "messages" | "checks", title: string, text: string) => <label className="grid cursor-pointer grid-cols-[26px_1fr] gap-x-3"><input type="checkbox" name={name} defaultChecked={settings[name]} className="mt-0.5" /><span><strong className="block pt-0.5 font-semibold">{title}</strong><span className="text-soft">{text}</span></span></label>;
  return (
    <>
      <form action={admin} key={JSON.stringify(settings)} className={`${CARD} grid max-w-2xl gap-7`}>
        <input type="hidden" name="do" value="settings" />
        <label className="font-semibold">Notice to all users<span className="block font-normal text-soft">Shows at the top of everyone&apos;s dashboard. Leave it empty to show nothing.</span><textarea name="notice" rows={3} maxLength={300} defaultValue={settings.notice} className="field mt-2 block w-full" /></label>
        {box("messages", "Take new messages", "Turn this off to stop new feature ideas, problems, ratings and questions. People can still reply to old ones.")}
        {box("checks", "Allow quick checks", "Turn this off to pause checks against your saved research. Scans with the Chrome extension keep working.")}
        <div><SendButton className="btn btn-accent btn-lg">Save settings</SendButton></div>
      </form>
    </>
  );
}
