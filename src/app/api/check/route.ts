import research from "@/data/research.json";
import { adviceFor } from "@/lib/advice";
import { readDesk } from "@/lib/deskfile";
import { hourLimit } from "@/lib/limit";
import { matchTopic } from "@/lib/match";
import { userId } from "@/lib/account";
import { locked } from "@/lib/pay";

// Quick check, mainly for phones: matches an idea with our saved research and returns that one topic only.
const tooMany = hourLimit(process.env.NODE_ENV === "development" ? 500 : 20);

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { idea?: unknown; phone?: unknown } | null;
  const idea = typeof body?.idea === "string" ? body.idea.replace(/\s+/g, " ").trim() : "";
  if (idea.length < 2 || idea.length > 200) return Response.json({ error: "Use between 2 and 200 letters." }, { status: 400 });
  if (tooMany(request)) {
    return Response.json({ error: "That's a lot of checks. Please try again in an hour." }, { status: 429 });
  }
  const { settings } = await readDesk().catch(() => ({ settings: { checks: true } }));
  if (!settings.checks) return Response.json({ error: "Quick checks are paused for a short time. Please try again later." }, { status: 503 });
  const topic = matchTopic(idea, research.topics);
  // Without a plan only the number of sellers leaves the server. The score, the prices and the names stay here.
  let closed: boolean;
  try { closed = await locked(await userId()); } catch { return Response.json({ error: "We couldn't look up your plan. Please try again in a minute." }, { status: 503 }); }
  if (closed) return Response.json({ at: research.at, locked: true, topic: topic && { base: topic.base }, seen: topic?.evidence.sellers ?? 0 });
  // On a computer AI comes later, when the extension's scan has given it more to work with.
  const advice = body?.phone !== true ? null : await adviceFor(idea, topic?.base ?? null, topic?.evidence ?? null, research.at);
  return Response.json({ at: research.at, topic, advice });
}
