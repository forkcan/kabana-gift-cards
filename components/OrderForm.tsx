"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MAX_AMOUNT,
  MESSAGE_MAX,
  MIN_AMOUNT,
  PRESET_AMOUNTS,
  formatPKR,
  validateOrder,
  type FieldErrors,
  type OrderInput,
} from "@/lib/order-rules";
import { GiftCard } from "./GiftCard";
import { WhatsAppIcon } from "./Logo";
import { Shape } from "./Doodles";

const EMPTY: OrderInput = {
  amount: 5000,
  forSomeoneElse: true,
  recipientName: "",
  recipientWhatsapp: "",
  message: "",
  buyerName: "",
  buyerWhatsapp: "",
  buyerEmail: "",
};

export function OrderForm({ intro }: { intro: React.ReactNode }) {
  const router = useRouter();
  const [v, setV] = useState<OrderInput>(EMPTY);
  const [custom, setCustom] = useState("");
  const [usingCustom, setUsingCustom] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof OrderInput, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const amount = usingCustom ? Number(custom.replace(/[^\d]/g, "")) || 0 : v.amount;
  const current: OrderInput = { ...v, amount };
  const liveErrors = useMemo(() => validateOrder(current), [JSON.stringify(current)]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof OrderInput>(k: K, val: OrderInput[K]) => {
    setV((p) => ({ ...p, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const blur = (k: keyof OrderInput) => setTouched((t) => ({ ...t, [k]: true }));
  const err = (k: keyof OrderInput) => errors[k] ?? (touched[k] ? liveErrors[k] : undefined);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    const found = validateOrder(current);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(current),
      });
      const json = await res.json();
      if (res.status === 422) {
        setErrors(json.errors ?? {});
        setSubmitting(false);
        return;
      }
      if (!res.ok) throw new Error(json.error || "Something went wrong");
      router.push(`/order/${json.order.id}`);
    } catch {
      setServerError("We couldn't start your order. Check your connection and try again.");
      setSubmitting(false);
    }
  }

  const toName = v.forSomeoneElse ? v.recipientName.trim() : v.buyerName.trim();
  const fromName = v.forSomeoneElse ? v.buyerName.trim() : "";

  return (
    <div className="order">
      <div className="order__aside">
        {intro}
        <div className="order__card">
          <Shape name="flower" className="deco deco--flower" />
          <Shape name="dots" className="deco deco--dots" />
          <Shape name="sparkle" className="deco deco--sparkle" />
          <GiftCard amount={amount || null} to={toName} from={v.forSomeoneElse ? fromName : null} />
          {v.message.trim() && (
            <p className="order__note">
              <span>Your note</span>“{v.message.trim()}”
            </p>
          )}
        </div>
      </div>

      <form ref={formRef} className="form" onSubmit={onSubmit} noValidate aria-describedby="form-help">
        <p id="form-help" className="sr-only">
          All fields are required unless marked optional.
        </p>

        <fieldset className="form__step">
          <legend className="form__legend">
            <span className="form__num">1</span>Choose an amount
          </legend>
          <div className="chips" role="radiogroup" aria-label="Card amount">
            {PRESET_AMOUNTS.map((a) => (
              <button
                key={a}
                type="button"
                role="radio"
                aria-checked={!usingCustom && v.amount === a}
                className="chip"
                onClick={() => {
                  setUsingCustom(false);
                  set("amount", a);
                }}
              >
                <span className="chip__cur">PKR</span>
                {a.toLocaleString("en-PK")}
              </button>
            ))}
            <button
              type="button"
              role="radio"
              aria-checked={usingCustom}
              className="chip chip--other"
              onClick={() => {
                setUsingCustom(true);
                setTimeout(() => document.getElementById("custom-amount")?.focus(), 0);
              }}
            >
              Other amount
            </button>
          </div>
          {usingCustom && (
            <div className="field field--custom">
              <label htmlFor="custom-amount">Amount in PKR</label>
              <div className="input-affix">
                <span aria-hidden="true">PKR</span>
                <input
                  id="custom-amount"
                  name="amount"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="7,500"
                  value={custom ? Number(custom).toLocaleString("en-PK") : ""}
                  onChange={(e) => {
                    setCustom(e.target.value.replace(/[^\d]/g, "").slice(0, 6));
                    if (errors.amount) setErrors((x) => ({ ...x, amount: undefined }));
                  }}
                  onBlur={() => blur("amount")}
                  aria-invalid={!!err("amount")}
                  aria-describedby="amount-hint amount-err"
                />
              </div>
              <p id="amount-hint" className="field__hint">
                Any amount from {formatPKR(MIN_AMOUNT)} to {formatPKR(MAX_AMOUNT)}, in steps of 100.
              </p>
            </div>
          )}
          <FieldError id="amount-err" msg={err("amount")} />
        </fieldset>

        <fieldset className="form__step">
          <legend className="form__legend">
            <span className="form__num">2</span>Who is it for?
          </legend>
          <div className="toggle" role="radiogroup" aria-label="Who is the card for">
            <button
              type="button"
              role="radio"
              aria-checked={v.forSomeoneElse}
              onClick={() => set("forSomeoneElse", true)}
            >
              Someone else
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={!v.forSomeoneElse}
              onClick={() => set("forSomeoneElse", false)}
            >
              Myself
            </button>
          </div>

          {v.forSomeoneElse ? (
            <div className="grid2">
              <Field
                id="recipientName"
                label="Their name"
                value={v.recipientName}
                onChange={(x) => set("recipientName", x)}
                onBlur={() => blur("recipientName")}
                error={err("recipientName")}
                autoComplete="off"
                placeholder="Ayesha"
              />
              <Field
                id="recipientWhatsapp"
                label="Their WhatsApp number"
                value={v.recipientWhatsapp}
                onChange={(x) => set("recipientWhatsapp", x)}
                onBlur={() => blur("recipientWhatsapp")}
                error={err("recipientWhatsapp")}
                type="tel"
                inputMode="tel"
                autoComplete="off"
                placeholder="0300 1234567"
                hint="We send the card code here."
              />
              <div className="field grid2__full">
                <label htmlFor="message">
                  A note for them <span className="field__opt">optional</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={3}
                  maxLength={MESSAGE_MAX}
                  value={v.message}
                  onChange={(e) => set("message", e.target.value)}
                  placeholder="Happy birthday! Your next pottery class is on me."
                  aria-describedby="message-count"
                />
                <p id="message-count" className="field__hint field__hint--count">
                  {v.message.length}/{MESSAGE_MAX}
                </p>
              </div>
            </div>
          ) : (
            <p className="form__aside-text">
              <WhatsAppIcon className="wa-ico" /> We&rsquo;ll send the card to your own WhatsApp number below.
            </p>
          )}
        </fieldset>

        <fieldset className="form__step">
          <legend className="form__legend">
            <span className="form__num">3</span>Your details
          </legend>
          <div className="grid2">
            <Field
              id="buyerName"
              label="Your name"
              value={v.buyerName}
              onChange={(x) => set("buyerName", x)}
              onBlur={() => blur("buyerName")}
              error={err("buyerName")}
              autoComplete="name"
              placeholder="Bilal"
            />
            <Field
              id="buyerWhatsapp"
              label="Your WhatsApp number"
              value={v.buyerWhatsapp}
              onChange={(x) => set("buyerWhatsapp", x)}
              onBlur={() => blur("buyerWhatsapp")}
              error={err("buyerWhatsapp")}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="0321 7654321"
              hint={v.forSomeoneElse ? "For your receipt and if we need to reach you." : "We send the card code here."}
            />
            <Field
              id="buyerEmail"
              label="Email"
              optional
              value={v.buyerEmail}
              onChange={(x) => set("buyerEmail", x)}
              onBlur={() => blur("buyerEmail")}
              error={err("buyerEmail")}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@email.com"
              hint="For a copy of your receipt."
              full
            />
          </div>
        </fieldset>

        <div className="form__pay">
          <div className="form__total">
            <span>To pay</span>
            <strong>{amount ? formatPKR(amount) : "–"}</strong>
          </div>
          <button type="submit" className="btn btn--primary btn--lg" disabled={submitting}>
            {submitting ? "Starting your order…" : "Continue to payment"}
            {!submitting && <Arrow />}
          </button>
        </div>
        {serverError && (
          <p className="form__server-error" role="alert">
            {serverError}
          </p>
        )}
        <p className="form__small">
          Card codes go out on WhatsApp as soon as your payment clears. Cards are valid for 12 months and can be
          spent across several visits.
        </p>
      </form>
    </div>
  );
}

function FieldError({ id, msg }: { id: string; msg?: string }) {
  return (
    <p id={id} className="field__error" role={msg ? "alert" : undefined}>
      {msg ?? ""}
    </p>
  );
}

function Field(props: {
  id: keyof OrderInput;
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  error?: string;
  hint?: string;
  optional?: boolean;
  full?: boolean;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  placeholder?: string;
}) {
  const { id } = props;
  return (
    <div className={`field${props.full ? " grid2__full" : ""}`}>
      <label htmlFor={id}>
        {props.label} {props.optional && <span className="field__opt">optional</span>}
      </label>
      <input
        id={id}
        name={id}
        type={props.type ?? "text"}
        inputMode={props.inputMode}
        autoComplete={props.autoComplete}
        placeholder={props.placeholder}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        onBlur={props.onBlur}
        aria-invalid={!!props.error}
        aria-describedby={`${id}-hint ${id}-err`}
      />
      {props.hint && (
        <p id={`${id}-hint`} className="field__hint">
          {props.hint}
        </p>
      )}
      <FieldError id={`${id}-err`} msg={props.error} />
    </div>
  );
}

export function Arrow() {
  return (
    <svg viewBox="0 0 20 20" className="btn__arrow" aria-hidden="true">
      <path d="M4 10h11m-4-4.5L15.5 10 11 14.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
