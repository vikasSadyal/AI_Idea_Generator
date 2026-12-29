import { EVENTS, type EventName } from "@/lib/events";
import { saveEvent } from "@/lib/eventlog";
import { hourLimit } from "@/lib/limit";

const tooMany = hourLimit(1000);
const done = () => new Response(null, { status: 204 });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return new Response(null, { status: 403 });
  if (Number(request.headers.get("content-length")) > 2000 || tooMany(request)) return done();
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
  const visit = text(body?.visit, 16), name = text(body?.name, 20), path = text(body?.path, 120);
  if (!/^[0-9a-f]{16}$/.test(visit) || !Object.hasOwn(EVENTS, name) || !path.startsWith("/")) return done();
  await saveEvent({ at: new Date().toISOString(), visit, name: name as EventName, path, detail: text(body?.detail, 60), device: body?.device === "Phone" ? "Phone" : "Computer", from: text(body?.from, 80) })
    .catch(error => console.error("This visit wasn't counted:", error));
  return done();
}
