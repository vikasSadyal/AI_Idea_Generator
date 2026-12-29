import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const accountsOn = Boolean(URL_ && KEY);

export async function serverSupabase() {
  const jar = await cookies();
  return createServerClient(URL_, KEY, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: list => { try { list.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch { /* a page can't set cookies; the browser renews the login itself */ } },
    },
  });
}
// The logged-in user's id, or null. It checks the login's signature, so a made-up cookie doesn't pass.
export async function userId() {
  if (!accountsOn) return null;
  try { return (await (await serverSupabase()).auth.getClaims()).data?.claims.sub ?? null; } catch { return null; }
}
// The same check, with the name and email that belong to the login.
export type Person = { id: string; name: string; email: string };
export async function person(): Promise<Person | null> {
  if (!accountsOn) return null;
  try {
    const claims = (await (await serverSupabase()).auth.getClaims()).data?.claims;
    return claims?.sub ? { id: claims.sub, email: claims.email ?? "", name: String(claims.user_metadata?.full_name ?? "") } : null;
  } catch { return null; }
}
