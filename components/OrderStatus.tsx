"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { GiftCard } from "./GiftCard";
import { WhatsAppIcon } from "./Logo";
import { Shape } from "./Doodles";
import { Arrow } from "./OrderForm";
import type { PublicOrder } from "@/lib/store";
import { displayPakMobile, formatPKR } from "@/lib/order-rules";

type Props = { initial: PublicOrder; mockPayments: boolean };

export function OrderStatus({ initial, mockPayments }: Props) {
  const [order, setOrder] = useState(initial);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const refresh = useCallback(async () => {
    const res = await fetch(`/api/orders/${order.id}`, { cache: "no-store" });
    if (!res.ok) return;
    const next: PublicOrder = (await res.json()).order;
    // Never step backwards (a slow poll can land after a newer state).
    setOrder((cur) => (cur.status !== "awaiting_payment" && next.status === "awaiting_payment" ? cur : next));
  }, [order.id]);

  // Poll while we wait for the gateway's confirmation to reach the server.
  useEffect(() => {
    if (order.status !== "awaiting_payment" && order.status !== "paid") return;
    const t = setInterval(refresh, 4000);
    return () => clearInterval(t);
  }, [order.status, refresh]);

  async function pay() {
    setPayError(null);
    setPaying(true);
    try {
      // ─── PAYMENT GATEWAY GOES HERE ──────────────────────────────────────────
      // Replace this block with the gateway's checkout: redirect to its hosted
      // payment page or open its widget, passing order.id and order.amount.
      // The gateway then calls /api/payments/webhook, which activates the code.
      if (!mockPayments) throw new Error("gateway-missing");
      const res = await fetch("/api/payments/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      if (!res.ok) throw new Error("simulate-failed");
      const json = await res.json();
      if (json.order) setOrder(json.order);
      else await refresh();
    } catch (e) {
      setPayError(
        String(e).includes("gateway-missing")
          ? "Online payment isn't switched on yet. Please try again soon."
          : "The payment didn't go through. You haven't been charged. Try again."
      );
    } finally {
      setPaying(false);
    }
  }

  async function copy() {
    if (!order.code) return;
    try {
      await navigator.clipboard.writeText(order.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: code stays visible to copy by hand */
    }
  }

  const done = order.status === "sent" || order.status === "send_failed";
  const to = order.forSomeoneElse ? order.recipientName : order.buyerName;
  const sendTo = displayPakMobile(order.sendTo);
  const expires = order.expires
    ? new Date(order.expires).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : null;

  return (
    <div className="status">
      <div className="status__card">
        <Shape name="flower" className="deco deco--flower" />
        <Shape name="dots" className="deco deco--dots" />
        <Shape name="sparkle" className="deco deco--sparkle" />
        <GiftCard
          amount={order.amount}
          to={to}
          from={order.forSomeoneElse ? order.buyerName : null}
          code={order.code}
          revealed={!!order.code}
        />
      </div>

      <div className="status__panel">
        {order.status === "awaiting_payment" && (
          <>
            <h1 className="status__title">Pay for your card</h1>
            <dl className="summary">
              <div>
                <dt>Gift card</dt>
                <dd>{formatPKR(order.amount)}</dd>
              </div>
              <div>
                <dt>For</dt>
                <dd>{to}</dd>
              </div>
              <div>
                <dt>Sent on WhatsApp to</dt>
                <dd className="num">{sendTo}</dd>
              </div>
              <div className="summary__total">
                <dt>Total</dt>
                <dd>{formatPKR(order.amount)}</dd>
              </div>
            </dl>

            <div className="gateway" id="payment-gateway">
              {/* The payment gateway's widget or redirect button mounts here. */}
              <button type="button" className="btn btn--primary btn--lg btn--block" onClick={pay} disabled={paying}>
                {paying ? "Confirming payment…" : `Pay ${formatPKR(order.amount)}`}
                {!paying && <Arrow />}
              </button>
              {mockPayments && (
                <p className="gateway__test">
                  Test mode: this button simulates a successful payment. No money moves.
                </p>
              )}
              {payError && (
                <p className="form__server-error" role="alert">
                  {payError}
                </p>
              )}
            </div>
            <Link href="/" className="link-back">
              Start a new order
            </Link>
          </>
        )}

        {order.status === "paid" && (
          <div aria-live="polite">
            <h1 className="status__title">Payment received</h1>
            <p className="status__lead">Sending the card to WhatsApp now…</p>
          </div>
        )}

        {done && order.code && (
          <div aria-live="polite">
            <h1 className="status__title">
              {order.status === "sent" ? "Card sent!" : "Your card is ready"}
            </h1>
            {order.status === "sent" ? (
              <p className="status__lead">
                <WhatsAppIcon className="wa-ico wa-ico--green" />
                {order.forSomeoneElse ? `${order.recipientName} has it on WhatsApp at ` : "It's on your WhatsApp at "}
                <span className="num">{sendTo}</span>.
              </p>
            ) : (
              <p className="status__lead status__lead--warn">
                We couldn&rsquo;t reach <span className="num">{sendTo}</span> on WhatsApp. The card is paid for and
                active. Share the code below yourself, and we&rsquo;ll try again too.
              </p>
            )}

            <div className="codebox">
              <span className="codebox__label">Card code</span>
              <span className="codebox__code" translate="no">
                {order.code}
              </span>
              <button type="button" className="btn btn--ghost" onClick={copy}>
                {copied ? "Copied" : "Copy code"}
              </button>
            </div>

            <ul className="facts">
              <li>
                <strong>{formatPKR(order.amount)}</strong> to spend at Kabana House, Gulberg, Lahore.
              </li>
              <li>Show the code at the counter. Spend it in one go or over several visits.</li>
              {expires && <li>Valid until {expires}.</li>}
            </ul>
            <Link href="/" className="btn btn--outline">
              Buy another card
            </Link>
          </div>
        )}

        {order.status === "no_codes_left" && (
          <div role="alert">
            <h1 className="status__title">We&rsquo;ve run out of cards</h1>
            <p className="status__lead status__lead--warn">
              Your payment went through, but every card in the current batch is sold. We&rsquo;ll send your code on
              WhatsApp to <span className="num">{sendTo}</span> as soon as new cards are printed, or refund you if
              you&rsquo;d rather.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
