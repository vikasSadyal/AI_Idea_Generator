import { accountsOn, userId } from "@/lib/account";
import { saveError } from "@/lib/errorlog";
import { hourLimit } from "@/lib/limit";
import { readTrending } from "@/lib/trending";

const tooMany = hourLimit(process.env.NODE_ENV === "development" ? 500 : 60);
export async function GET(request: Request) {
  if (tooMany(request)) return Response.json({ error: "That's a lot of visits. Please try again in an hour." }, { status: 429 });
  if (accountsOn && !(await userId())) return Response.json({ error: "Log in to see what people check.", login: true }, { status: 401 });
  try { return Response.json({ list: await readTrending() }, { headers: { "Cache-Control": "private, no-store" } }); }
  catch (error) {
    void saveError({ kind: "Server", message: `Trending ideas: ${error instanceof Error ? error.message : "no answer"}`, where: "/app/trending" });
    return Response.json({ error: "The list couldn't be loaded. Please try again in a few minutes." }, { status: 503 });
  }
}
