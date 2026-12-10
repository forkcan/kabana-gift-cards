import { NextResponse } from "next/server";
import { fulfilPaidOrder } from "@/lib/fulfil";
import { isDemoStore, publicOrder } from "@/lib/store";

/**
 * Test-only stand-in for a successful gateway payment.
 * Works only when PAYMENTS_MODE=mock AND no sheet is connected, so it can only ever
 * hand out fake KH-TEST codes, never a real card.
 */
export async function POST(req: Request) {
  if (process.env.PAYMENTS_MODE !== "mock" || !isDemoStore()) {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }
  const { orderId } = (await req.json()) as { orderId: string };
  const order = await fulfilPaidOrder(orderId, "TEST-" + Date.now());
  return NextResponse.json({ ok: true, order: publicOrder(order) });
}
