# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router, TypeScript), chosen by the user. Plain CSS, no UI framework.

## Users

People in Lahore buying a Kabana House gift card online, either for themselves or as a gift for someone else. They are usually on a phone and expect the card to arrive on WhatsApp.

## Product Purpose

Let a customer buy a Kabana House gift card online. They enter their details and the recipient's, pick a value, and pay through Kabana House's payment gateway (not chosen yet). Once payment is confirmed, the next unsold serial code from the gift card sheet is activated for that value and sent to the recipient on WhatsApp.

## Positioning

The card is the same code system staff already use at the counter (the Google Sheet with Cards, Log, Verify and Settings tabs). An online sale activates a real pre-printed code, so the counter checks and redeems it exactly like a card sold in person.

## Operating Context

- Codes look like `KH-XXXX-XXXX`. They use no 0, O, 1, I or L, and the last character is a check character.
- Printed cards start as Unsold and only gain a balance when sold. A sale sets Value, Status=Sold, Sold on, Recipient, Expires, Balance, and adds a row to the Log tab.
- Cards can be redeemed in parts until the balance is used up.
- Card validity comes from Settings → "Card validity (months)", currently 12 (a placeholder until Kabana House confirms its policy).
- Currency is PKR.

## Capabilities and Constraints

- Delivery: WhatsApp message only (confirmed).
- Values: preset amounts plus a custom amount (confirmed). The preset figures and the custom minimum and maximum are open decisions.
- Buyer: buying for yourself or as a gift are both supported (confirmed).
- Payment gateway: to be added later. The frontend exposes a single integration point.
- The site must never trust the browser to say an order is paid. Only the gateway's server-side confirmation activates a code.

## Brand Commitments

- Use kabana.house as the visual reference (user instruction): cream ground, dark ink, orange accent, Londrina Solid display type, the Kabana House wordmark, and the orange marquee band.
- Location is written as Gulberg, Lahore.

## Evidence on Hand

- Wordmark SVG taken from kabana.house.
- No photography of the venue yet; the venue is "opening soon". Do not fabricate venue photos, reviews or customer quotes.

## Product Principles

1. The card is the product: show it, and show it updating as the buyer fills the form.
2. One honest path: amount, recipient, buyer, pay, code on WhatsApp.
3. The sheet stays the source of truth for codes and balances.
4. Clear failure states: if payment or delivery fails, say what happened and what Kabana House will do next.
