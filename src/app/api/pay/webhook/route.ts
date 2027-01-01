import { saveError } from "@/lib/errorlog";
import { finishPay, markRefunded } from "@/lib/pay";
import { webhookSigned } from "@/lib/razorpay";

// Razorpay calls this by itself, so a plan starts even when the buyer closed the page too early.
// In Razorpay: Settings, Webhooks, https://www.aiideagenerator.in/api/pay/webhook (with www, because Razorpay doesn't follow a redirect), with payment.captured and refund.processed.
type Event = { event?: string; payload?: { payment?: { entity?: { id?: string; amount?: number; amount_refunded?: number } } } };
export async function POST(request: Request) {
  const body = await request.text();
  if (!webhookSigned(body, request.headers.get("x-razorpay-signature") ?? "")) return new Response("Wrong signature", { status: 400 });
  try {
    const { event, payload } = JSON.parse(body) as Event, payment = payload?.payment?.entity;
    if (event === "payment.captured" && payment?.id) await finishPay(payment.id);
    if (event === "refund.processed" && payment?.id && payment.amount_refunded === payment.amount) await markRefunded(payment.id);
    return new Response("ok");
  } catch (error) {
    await saveError({ kind: "Server", message: `Payment message from Razorpay didn't work: ${error}`, where: "POST /api/pay/webhook" });
    return new Response("Try again", { status: 500 }); // Razorpay sends it again later
  }
}
