import { createHash } from "node:crypto";
import { KINDS, MOST, type Kind, type StoredTicket, type Ticket } from "@/lib/desk";
import { changeDesk, newId, readDesk } from "@/lib/deskfile";
import { saveError } from "@/lib/errorlog";
import { hourLimit } from "@/lib/limit";

// The user's side of messages. A browser proves which messages are its own with a long random key.
const tooMany = hourLimit(40);
const fail = (error: string, status = 400) => Response.json({ error }, { status });
const seenBy = ({ owner, adminNew, ...ticket }: StoredTicket): Ticket => { void owner; void adminNew; return { ...ticket, adminNew: false }; };

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return fail("Not allowed.", 403);
  if (Number(request.headers.get("content-length")) > 20_000) return fail("That message is too long.", 413);
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return fail("That didn't work. Try again.");
  const key = typeof body.key === "string" && /^[0-9a-f]{32}$/.test(body.key) ? body.key : "";
  const owner = key && createHash("sha256").update(key).digest("hex");
  const text = typeof body.text === "string" ? body.text.trim().slice(0, MOST) : "", at = new Date().toISOString();
  try {
    if (body.do === "new" || body.do === "reply") {
      if (!owner) return fail("That didn't work. Reload the page and try again.");
      if (tooMany(request)) return fail("That's a lot of messages. Please try again in an hour.", 429);
      const error = await changeDesk(desk => {
        if (body.do === "reply") {
          const ticket = desk.tickets.find(t => t.id === body.id && t.owner === owner);
          if (!ticket) return "That message wasn't found.";
          if (!ticket.open) return "This message is closed. Send a new one.";
          if (!text) return "Write a message first.";
          if (ticket.notes.length >= 100) return "This one is full. Send a new message.";
          ticket.notes.push({ from: "user", text, at }); ticket.adminNew = true;
          return "";
        }
        if (!desk.settings.messages) return "We aren't taking messages right now.";
        const kind = body.kind as Kind, stars = Number(body.stars);
        if (typeof kind !== "string" || !Object.hasOwn(KINDS, kind)) return "Choose what it is about.";
        if (kind === "rating" ? !(Number.isInteger(stars) && stars >= 1 && stars <= 5) : !text) return kind === "rating" ? "Choose 1 to 5 stars." : "Write a message first.";
        if (desk.tickets.length >= 5000) return "We can't take more messages right now.";
        desk.tickets.push({ id: newId(), owner, kind, stars: kind === "rating" ? stars : 0, open: true, at, notes: text ? [{ from: "user", text, at }] : [], device: body.device === "Phone" ? "Phone" : "Computer", extension: body.extension === true, userNew: false, adminNew: true });
        return "";
      });
      if (error) return fail(error);
    }
    if (body.do === "seen" && owner) await changeDesk(desk => { for (const t of desk.tickets) if (t.owner === owner && t.id === body.id) t.userNew = false; });
    const desk = await readDesk();
    return Response.json({ notice: desk.settings.notice, open: desk.settings.messages, tickets: owner ? desk.tickets.filter(t => t.owner === owner).slice(-100).map(seenBy).reverse() : [] });
  } catch (error) {
    console.error("Messages didn't work:", error);
    await saveError({ kind: "Server", message: `Messages didn't work: ${error}`, where: "POST /api/desk" });
    return fail("Your message couldn't be saved. Please try again later.", 500);
  }
}
