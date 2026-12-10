import { NextResponse } from "next/server";
import { getStore, publicOrder } from "@/lib/store";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{20,4000}$/.test(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const order = await getStore().get(id);
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ order: publicOrder(order) }, { headers: { "Cache-Control": "no-store" } });
}
