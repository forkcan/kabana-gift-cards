# Kabana House gift cards

A Next.js site for buying Kabana House gift cards online. Here is how it works:

1. The customer picks an amount, says who the card is for, and enters their own details. The card preview updates as they type.
2. **Continue to payment** creates an order (status `awaiting_payment`).
3. They pay through the payment gateway (not built yet; see below).
4. The gateway confirms the payment to `/api/payments/webhook`. The server then takes the first **Unsold** code on the sheet's Cards tab, marks it **Sold** with the value, recipient, sold-on date and expiry, adds a row to the Log tab, and sends the code on WhatsApp.
5. The order page shows the card with its code and says where it was sent.

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

With no sheet connected, the site runs in **preview mode** and shows a yellow "Preview" bar. Nothing is saved: each order is kept inside its own encrypted order link, so preview mode also works on serverless hosting such as Vercel. Codes look like `KH-TEST-XXXX` and WhatsApp messages are printed to the server log. With `PAYMENTS_MODE=mock`, the pay button simulates a successful payment. This only works while no sheet is connected, so it can never hand out a real card.

## Connect the Google Sheet

1. Open the Kabana House Gift Cards sheet, then go to **Extensions → Apps Script**.
2. Add a new file, `WebsiteOrders.gs`, and paste in `apps-script/WebsiteOrders.gs`.
3. Go to **Project Settings → Script properties** and add `WEBSITE_SECRET` with a long random value.
4. Choose **Deploy → New deployment → Web app**. Set *Execute as: Me* and *Who has access: Anyone*.
5. In `.env.local`, set `SHEET_WEBAPP_URL` to the `/exec` URL and `SHEET_WEBAPP_SECRET` to the same secret.

On first use the script creates an **Orders** tab. It uses a lock so that two payments arriving at the same moment never get the same code, and an order that is confirmed twice keeps its first code. If no Unsold codes are left, the order is marked `no_codes_left`, and the customer sees a message saying their card will follow.

If `Code.gs` already has a `doPost()`, rename the one in `WebsiteOrders.gs` and call it from yours.

## Add the payment gateway

You only need to change two places:

- `components/OrderStatus.tsx`, the `pay()` function (marked **PAYMENT GATEWAY GOES HERE**). Replace the simulated payment with the gateway's redirect or widget, passing `order.id` and `order.amount`.
- `app/api/payments/webhook/route.ts`. Verify the gateway's signature, check that the amount matches, then call `fulfilPaidOrder(orderId, transactionId)`.

Never activate a card from the browser's return URL. Only the server-to-server callback should do it.

## WhatsApp

Set `WHATSAPP_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` (WhatsApp Cloud API). Messages that a business starts need a Meta-approved template. `lib/whatsapp.ts` expects a template named `gift_card_delivery` with five body variables: recipient name, sender, amount, code and expiry date. The suggested wording is in that file.

## Still to decide

- The preset amounts (2,500 / 5,000 / 10,000 / 20,000) and the custom range (PKR 1,000–50,000, in steps of 100) are placeholders. Change them in `lib/order-rules.ts`.
- Card validity comes from Settings → "Card validity (months)", which is currently 12 (also a placeholder in the sheet).
- Body font: kabana.house uses a licensed face (CDA Independence). Figtree stands in for it. Add the licensed file under `app/fonts` and load it with `next/font/local` in `app/layout.tsx`.
