import "server-only";
import type { Order } from "./store";
import { formatPKR } from "./order-rules";

/**
 * Sends the gift card to WhatsApp through the WhatsApp Cloud API.
 * Business-initiated messages need an approved template. Suggested template
 * "gift_card_delivery" with 5 body variables:
 *   Hi {{1}}, {{2}} sent you a Kabana House gift card worth {{3}}.
 *   Your code: {{4}}
 *   Show this code at the counter in Gulberg, Lahore. Valid until {{5}}.
 * Without WHATSAPP_TOKEN the message is printed to the server console instead.
 */
export async function sendGiftCardWhatsApp(o: Order): Promise<void> {
  if (!o.code) throw new Error("Order has no code yet");
  const to = (o.forSomeoneElse ? o.recipientWhatsapp : o.buyerWhatsapp).replace(/^\+/, "");
  const name = o.forSomeoneElse ? o.recipientName : o.buyerName;
  const from = o.forSomeoneElse ? o.buyerName : "You";
  const until = o.expires
    ? new Date(o.expires).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : "";
  const params = [name, from, formatPKR(o.amount), o.code, until];

  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) {
    console.log(`[whatsapp:demo] to +${to}:`, params.join(" | "), o.message ? `| note: ${o.message}` : "");
    return;
  }

  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name: process.env.WHATSAPP_TEMPLATE_NAME || "gift_card_delivery",
        language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
        components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text })) }],
      },
    }),
  });
  if (!res.ok) throw new Error(`WhatsApp send failed: HTTP ${res.status} ${await res.text()}`);
}
