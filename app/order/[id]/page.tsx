import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getStore, isDemoStore, publicOrder } from "@/lib/store";
import { OrderStatus } from "@/components/OrderStatus";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your gift card · Kabana House", robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{20,4000}$/.test(id)) notFound();
  const order = await getStore().get(id);
  if (!order) notFound();
  const mockPayments = process.env.PAYMENTS_MODE === "mock" && isDemoStore();
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap">
        <OrderStatus initial={publicOrder(order)} mockPayments={mockPayments} />
      </main>
      <SiteFooter />
    </>
  );
}
