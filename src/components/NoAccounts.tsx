import { CARD } from "./AdminParts";
import type { Problem } from "@/lib/accounts";

// Why the login accounts and their ideas can't be read, and what to do about it.
const SAYS: Record<Problem, React.ReactNode> = {
  admin: "To protect people's data, this needs the admin login. Put ADMIN_EMAIL and ADMIN_PASSWORD in .env.local, then log in.",
  key: <>Login accounts are kept in Supabase, and reading them needs your secret key. Copy it from the API keys page in your Supabase project&apos;s settings, paste it in .env.local after SUPABASE_SECRET_KEY=, save, and restart the site. Never share it.</>,
  sql: <>Supabase needs one small setup first. Open the file supabase/migrations/20261224160000_admin.sql, copy all of it into the SQL editor in Supabase and press Run. Then reload this page.</>,
  failed: "Supabase didn't answer. Look at your internet connection and reload the page.",
};
export function NoAccounts({ problem, title }: { problem: Problem; title: string }) {
  return <section className={`${CARD} mt-3`}><h2 className="text-2xl">{title}</h2><p className="mt-2 max-w-[75ch] text-lg">{SAYS[problem]}</p></section>;
}
// A plain link, because opening an account is written down and a preloaded page would count too.
export const OpenAccount = ({ id, name }: { id: string; name: string }) => <a href={`/admin/open?user=${id}`} target="_blank" rel="noopener" aria-label={`Open the account of ${name} in a new tab`} className="btn relative z-10 whitespace-nowrap">Open account</a>;
