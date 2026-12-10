import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from "node:crypto";
import { VALIDITY_MONTHS } from "./order-rules";

export type OrderStatus = "awaiting_payment" | "paid" | "sent" | "send_failed" | "no_codes_left";

export type Order = {
  id: string;
  createdAt: string;
  amount: number;
  forSomeoneElse: boolean;
  recipientName: string;
  recipientWhatsapp: string; // E.164
  message: string;
  buyerName: string;
  buyerWhatsapp: string; // E.164
  buyerEmail: string;
  status: OrderStatus;
  code?: string;
  expires?: string;
  paymentRef?: string;
};

export type NewOrder = Omit<Order, "id" | "createdAt" | "status" | "code" | "expires" | "paymentRef">;

/**
 * Where orders and codes live.
 * - With SHEET_WEBAPP_URL set: the Kabana House Gift Cards sheet, through apps-script/WebsiteOrders.gs.
 * - Without it: a preview store that keeps each order inside its encrypted ID and hands out
 *   obvious test codes (KH-TEST-xxxx). Nothing is saved.
 */
export interface OrderStore {
  create(o: NewOrder): Promise<Order>;
  get(id: string): Promise<Order | null>;
  /** Idempotent: activates the next Unsold code for this order, or returns the one already assigned. */
  activate(id: string, paymentRef: string): Promise<Order>;
  setStatus(id: string, status: OrderStatus): Promise<void>;
}

// ---------- Google Sheet (Apps Script web app) ----------

class SheetStore implements OrderStore {
  constructor(private url: string, private secret: string) {}

  private async call<T>(action: string, payload: Record<string, unknown>): Promise<T> {
    const res = await fetch(this.url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret: this.secret, action, ...payload }),
      cache: "no-store",
      redirect: "follow",
    });
    if (!res.ok) throw new Error(`Sheet ${action} failed: HTTP ${res.status}`);
    const json = (await res.json()) as { ok: boolean; error?: string; order?: T };
    if (!json.ok) throw new Error(`Sheet ${action} failed: ${json.error ?? "unknown error"}`);
    return json.order as T;
  }

  create(o: NewOrder) {
    return this.call<Order>("createOrder", { order: { ...o, id: randomUUID() } });
  }
  async get(id: string) {
    try {
      return await this.call<Order>("getOrder", { id });
    } catch (err) {
      if (String(err).includes("not found")) return null;
      throw err;
    }
  }
  activate(id: string, paymentRef: string) {
    return this.call<Order>("activateOrder", { id, paymentRef });
  }
  async setStatus(id: string, status: OrderStatus) {
    await this.call<Order>("setStatus", { id, status });
  }
}

// ---------- Preview store (no sheet connected) ----------
// Keeps the whole order inside its own encrypted ID, so the demo works on serverless hosting
// (Vercel) where memory isn't shared between requests. Codes are always fake KH-TEST-xxxx.

const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"; // no 0, O, 1, I, L

function previewKey() {
  return createHash("sha256").update(process.env.PREVIEW_SECRET || "kabana-house-gift-card-preview").digest();
}

function seal(o: Order): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", previewKey(), iv);
  const body = Buffer.concat([c.update(JSON.stringify(o), "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString("base64url");
}

function unseal(id: string): Order | null {
  try {
    const buf = Buffer.from(id, "base64url");
    const d = createDecipheriv("aes-256-gcm", previewKey(), buf.subarray(0, 12));
    d.setAuthTag(buf.subarray(12, 28));
    const json = Buffer.concat([d.update(buf.subarray(28)), d.final()]).toString("utf8");
    return { ...(JSON.parse(json) as Order), id };
  } catch {
    return null;
  }
}

function testCode(id: string) {
  const h = createHash("sha256").update(id).digest();
  let s = "";
  for (let i = 0; i < 4; i++) s += CODE_ALPHABET[h[i] % CODE_ALPHABET.length];
  return `KH-TEST-${s}`;
}

function addMonths(d: Date, m: number) {
  const r = new Date(d);
  r.setMonth(r.getMonth() + m);
  return r;
}

class PreviewStore implements OrderStore {
  async create(o: NewOrder) {
    const order: Order = { ...o, id: "", createdAt: new Date().toISOString(), status: "awaiting_payment" };
    order.id = seal(order);
    return order;
  }
  async get(id: string) {
    return unseal(id);
  }
  async activate(id: string, paymentRef: string) {
    const o = unseal(id);
    if (!o) throw new Error("Order not found");
    return {
      ...o,
      code: testCode(id),
      expires: addMonths(new Date(), VALIDITY_MONTHS).toISOString(),
      paymentRef,
      status: "paid" as const,
    };
  }
  async setStatus() {
    /* nothing is stored in preview mode */
  }
}

let store: OrderStore | null = null;
export function getStore(): OrderStore {
  if (store) return store;
  const url = process.env.SHEET_WEBAPP_URL;
  const secret = process.env.SHEET_WEBAPP_SECRET;
  store = url && secret ? new SheetStore(url, secret) : new PreviewStore();
  return store;
}

export const isDemoStore = () => !(process.env.SHEET_WEBAPP_URL && process.env.SHEET_WEBAPP_SECRET);

/** What the browser is allowed to see about an order. */
export function publicOrder(o: Order) {
  const paid = o.status !== "awaiting_payment";
  return {
    id: o.id,
    status: o.status,
    amount: o.amount,
    forSomeoneElse: o.forSomeoneElse,
    recipientName: o.recipientName,
    buyerName: o.buyerName,
    message: o.message,
    sendTo: o.forSomeoneElse ? o.recipientWhatsapp : o.buyerWhatsapp,
    code: paid ? o.code ?? null : null,
    expires: paid ? o.expires ?? null : null,
  };
}
export type PublicOrder = ReturnType<typeof publicOrder>;
