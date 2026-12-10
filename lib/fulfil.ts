import "server-only";
import { getStore } from "./store";
import { sendGiftCardWhatsApp } from "./whatsapp";

/**
 * Call this ONLY after the payment gateway has confirmed payment server-to-server
 * (its webhook / IPN), never because the browser said so.
 * Safe to call twice for the same order: the code is assigned once.
 */
export async function fulfilPaidOrder(orderId: string, paymentRef: string) {
  const store = getStore();
  const existing = await store.get(orderId);
  if (!existing) throw new Error("Order not found");
  if (existing.status === "sent") return existing;

  let order;
  try {
    order = await store.activate(orderId, paymentRef);
  } catch (err) {
    if (String(err).includes("No unsold codes")) {
      await store.setStatus(orderId, "no_codes_left");
      return { ...existing, status: "no_codes_left" as const };
    }
    throw err;
  }

  try {
    await sendGiftCardWhatsApp(order);
    await store.setStatus(orderId, "sent");
    return { ...order, status: "sent" as const };
  } catch (err) {
    console.error("[fulfil] WhatsApp delivery failed", err);
    await store.setStatus(orderId, "send_failed");
    return { ...order, status: "send_failed" as const };
  }
}
