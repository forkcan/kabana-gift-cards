import { NextResponse } from "next/server";
import { fulfilPaidOrder } from "@/lib/fulfil";

/**
 * PAYMENT GATEWAY CALLBACK (to be wired up).
 * Point your gateway's server-to-server notification (webhook / IPN) here.
 * 1. Verify the request really comes from the gateway (signature / hash using PAYMENT_WEBHOOK_SECRET,
 *    following the gateway's own docs).
 * 2. Check the paid amount and currency match the order.
 * 3. Call fulfilPaidOrder(orderId, gatewayTransactionId).
 */
export async function POST(req: Request) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Payment gateway not configured" }, { status: 503 });

  const raw = await req.text();
  // TODO(gateway): replace this placeholder check with the gateway's signature verification.
  if (req.headers.get("x-webhook-secret") !== secret) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }
  const event = JSON.parse(raw) as { orderId: string; transactionId: string; status: string };
  if (event.status !== "paid") return NextResponse.json({ ok: true, ignored: true });

  const order = await fulfilPaidOrder(event.orderId, event.transactionId);
  return NextResponse.json({ ok: true, status: order.status });
}
