import { ideasOf, isId } from "@/lib/accounts";

// One user's ideas, for an admin who is looking at that account. ideasOf checks the admin login.
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "", headers = { "Cache-Control": "no-store" };
  if (!isId(id)) return Response.json({ error: "Unknown account." }, { status: 400, headers });
  const answer = await ideasOf(id);
  return "problem" in answer ? Response.json({ error: answer.problem }, { status: answer.problem === "admin" ? 401 : 502, headers }) : Response.json(answer, { headers });
}
