import { accountsOn, person } from "@/lib/account";
import { PLANS } from "@/lib/content";
import { saveError } from "@/lib/errorlog";
import { hourLimit } from "@/lib/limit";
import { finishPay, forSale, lockOn, myPlan, startPay } from "@/lib/pay";
import { checkoutSigned, keyId, payMode, payReady } from "@/lib/razorpay";

// The buyer's side of payments, for the Billing page.
const tooMany = hourLimit(30);
const fail = (error: string, status = 400) => Response.json({ error }, { status });
const word = (v: unknown) => (typeof v === "string" ? v.slice(0, 200) : "");

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return fail("Not allowed.", 403);
  if (Number(request.headers.get("content-length")) > 5000) return fail("That didn't work.", 413);
  const body = await request.json().catch(() => null) as Record<string, unknown> | null, who = accountsOn ? await person() : null;
  if (!body) return fail("That didn't work. Try again.");
  try {
    if (body.do === "mine") {
      const mine = who ? await myPlan(who.id) : { plan: null, payments: [] };
      return Response.json({ test: payMode() === "test", buy: await payReady() ? PLANS.filter(p => forSale(p.name)).map(p => p.name) : [], locked: await lockOn() && !mine.plan, ...mine });
    }
    if (!who) return fail("Log in first.", 401);
    if (body.do === "start") {
      if (tooMany(request)) return fail("That's a lot of tries. Please try again in an hour.", 429);
      const made = await startPay(who, word(body.plan));
      return "error" in made ? fail(made.error) : Response.json({ ...made, key: keyId(), name: who.name, email: who.email });
    }
    if (body.do === "confirm") {
      const payment = word(body.payment);
      if (!checkoutSigned(word(body.order), payment, word(body.signature))) return fail("This payment couldn't be checked. If money left your account, send us the payment number.");
      if (await finishPay(payment) !== "done") return fail("Razorpay hasn't confirmed this payment yet. If money left your account, your plan starts by itself in a few minutes.");
      return Response.json(await myPlan(who.id));
    }
    return fail("That didn't work.");
  } catch (error) {
    console.error("Payment didn't work:", error);
    await saveError({ kind: "Server", message: `Payment didn't work: ${error}`, where: "POST /api/pay" });
    return fail(body.do === "confirm" ? "We couldn't check your payment just now. If money left your account, your plan starts by itself in a few minutes." : "Payments aren't working right now. No money was taken. Please try again later.", 502);
  }
}
