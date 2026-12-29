import { aiReady, improveIdea } from "@/lib/advice";
import { IDEA_MAX } from "@/lib/engine";
import { hourLimit } from "@/lib/limit";

// Rewrites a typed idea, or an attached document, as a clear idea: a name and a few sentences.
const tooMany = hourLimit(20);
const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length")) > 50_000) return fail("That document is too long.", 413);
  const body = await request.json().catch(() => null) as { idea?: unknown; document?: unknown } | null;
  const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const idea = text(body?.idea, IDEA_MAX), document = text(body?.document, 4000);
  if (idea.length < 2 && document.length < 2) return fail("Type an idea or attach a document first.", 400);
  if (!aiReady()) return fail("AI isn't switched on yet. Your idea still works without it.", 503);
  if (tooMany(request)) return fail("That's a lot of requests. Please try again in an hour.", 429);
  const better = await improveIdea(idea, document);
  return better ? Response.json({ idea: better }) : fail("AI is busy or has reached its limit for now. Try again in a few minutes, or use your own words.", 502);
}
