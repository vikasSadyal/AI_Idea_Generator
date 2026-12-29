import { accountsOn, userId } from "@/lib/account";
import { aiReady, keywordsFor } from "@/lib/advice";
import { IDEA_MAX } from "@/lib/engine";
import { hourLimit } from "@/lib/limit";
import { locked } from "@/lib/pay";

// Turns an idea into the ten keywords that the extension searches for.
const tooMany = hourLimit(20);
const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return fail("Not allowed.", 403);
  if (Number(request.headers.get("content-length")) > 10_000) return fail("That's too long.", 413);
  const body = await request.json().catch(() => null) as { idea?: unknown } | null;
  const idea = typeof body?.idea === "string" ? body.idea.trim().slice(0, IDEA_MAX) : "";
  if (idea.length < 2) return fail("Type an idea first.", 400);
  if (!aiReady()) return fail("AI isn't switched on yet.", 503);
  const user = await userId();
  if (accountsOn && !user) return fail("Log in first.", 401);
  if (await locked(user).catch(() => true)) return fail("This needs a plan.", 402);
  if (tooMany(request)) return fail("That's a lot of requests. Please try again in an hour.", 429);
  const words = await keywordsFor(idea);
  return words.length ? Response.json({ words }) : fail("AI is busy or has reached its limit for now.", 502);
}
