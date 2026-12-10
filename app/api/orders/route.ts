import { NextResponse } from "next/server";
import { normalisePakMobile, validateOrder, type OrderInput } from "@/lib/order-rules";
import { getStore, publicOrder } from "@/lib/store";

export async function POST(req: Request) {
  let body: Partial<OrderInput>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const input: OrderInput = {
    amount: Number(body.amount),
    forSomeoneElse: Boolean(body.forSomeoneElse),
    recipientName: String(body.recipientName ?? "").trim().slice(0, 80),
    recipientWhatsapp: String(body.recipientWhatsapp ?? ""),
    message: String(body.message ?? "").trim(),
    buyerName: String(body.buyerName ?? "").trim().slice(0, 80),
    buyerWhatsapp: String(body.buyerWhatsapp ?? ""),
    buyerEmail: String(body.buyerEmail ?? "").trim().slice(0, 120),
  };
  const errors = validateOrder(input);
  if (Object.keys(errors).length) return NextResponse.json({ errors }, { status: 422 });

  const order = await getStore().create({
    ...input,
    recipientName: input.forSomeoneElse ? input.recipientName : input.buyerName,
    recipientWhatsapp: normalisePakMobile(input.forSomeoneElse ? input.recipientWhatsapp : input.buyerWhatsapp)!,
    buyerWhatsapp: normalisePakMobile(input.buyerWhatsapp)!,
  });
  return NextResponse.json({ order: publicOrder(order) }, { status: 201 });
}
