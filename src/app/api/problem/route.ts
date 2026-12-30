import { saveError } from "@/lib/errorlog";
import { hourLimit } from "@/lib/limit";

// A page broke in someone's browser (lib/problem.ts).
const tooMany = hourLimit(30);
const done = () => new Response(null, { status: 204 });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) { try { if (new URL(origin).host !== request.headers.get("host")) return new Response(null, { status: 403 }); } catch { return new Response(null, { status: 403 }); } }
  if (Number(request.headers.get("content-length")) > 6000 || tooMany(request)) return done();
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const text = (v: unknown, most: number) => (typeof v === "string" ? v.slice(0, most) : "");
  if (text(body?.message, 1) && text(body?.where, 1) === "/") await saveError({ kind: "Browser", message: text(body?.message, 400), where: text(body?.where, 120), detail: text(body?.detail, 1500) });
  return done();
}
