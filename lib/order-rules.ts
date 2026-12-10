// Rules shared by the order form (browser) and the API (server).

export const PRESET_AMOUNTS = [2500, 5000, 10000, 20000] as const;
export const MIN_AMOUNT = 1000;
export const MAX_AMOUNT = 50000;
export const AMOUNT_STEP = 100;
export const MESSAGE_MAX = 160;
export const VALIDITY_MONTHS = 12; // mirrors Settings → "Card validity (months)"

export type OrderInput = {
  amount: number;
  forSomeoneElse: boolean;
  recipientName: string;
  recipientWhatsapp: string;
  message: string;
  buyerName: string;
  buyerWhatsapp: string;
  buyerEmail: string;
};

export type FieldErrors = Partial<Record<keyof OrderInput, string>>;

export function formatPKR(n: number): string {
  return "PKR " + n.toLocaleString("en-PK");
}

/** Accepts 03001234567, 3001234567, +92 300 1234567, 0092300… Returns +923001234567 or null. */
export function normalisePakMobile(raw: string): string | null {
  const digits = raw.replace(/[^\d+]/g, "");
  let d = digits.replace(/^\+/, "");
  if (d.startsWith("0092")) d = d.slice(2);
  if (d.startsWith("92")) d = d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  if (/^3\d{9}$/.test(d)) return "+92" + d;
  return null;
}

export function displayPakMobile(e164: string): string {
  const d = e164.replace(/^\+92/, "");
  return `+92 ${d.slice(0, 3)} ${d.slice(3)}`;
}

export function validateOrder(input: OrderInput): FieldErrors {
  const e: FieldErrors = {};
  const amt = Number(input.amount);
  if (!Number.isFinite(amt) || amt <= 0) e.amount = "Choose an amount for the card.";
  else if (amt < MIN_AMOUNT) e.amount = `The smallest card is ${formatPKR(MIN_AMOUNT)}.`;
  else if (amt > MAX_AMOUNT) e.amount = `The largest card is ${formatPKR(MAX_AMOUNT)}. For more, message us.`;
  else if (amt % AMOUNT_STEP !== 0) e.amount = `Use a round amount, in steps of ${AMOUNT_STEP}.`;

  if (input.forSomeoneElse) {
    if (!input.recipientName.trim()) e.recipientName = "Enter who the card is for.";
    if (!normalisePakMobile(input.recipientWhatsapp))
      e.recipientWhatsapp = "Enter their WhatsApp number, like 0300 1234567.";
  }
  if (input.message.length > MESSAGE_MAX) e.message = `Keep the message under ${MESSAGE_MAX} characters.`;
  if (!input.buyerName.trim()) e.buyerName = "Enter your name.";
  if (!normalisePakMobile(input.buyerWhatsapp))
    e.buyerWhatsapp = "Enter a Pakistani mobile number, like 0300 1234567.";
  if (input.buyerEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.buyerEmail.trim()))
    e.buyerEmail = "That email address looks incomplete.";

  return e;
}
