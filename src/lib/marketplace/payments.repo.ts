import { getAppDB } from "@/lib/platform/db";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";


export interface PaymentRecord {
  id: string;
  /** รหัสการจองแม่หมอ (null สำหรับรายการเติมเครดิต) */
  bookingId: string | null;
  /** เลขคำสั่งซื้อของเส้นทางเติมเครดิต (null สำหรับการจองแม่หมอ) */
  orderId: string | null;
  /**
   * เจ้าของรายการ — ด่านยืนยันการซื้อ **ต้อง** เทียบคอลัมน์นี้กับเซสชัน
   * ไม่ใช่เชื่อ `userId` ที่ไคลเอนต์ส่งมาคู่กับ `orderId` ที่เดินทางผ่าน query string (T-07)
   */
  userId: string | null;
  ticketId: string | null;
  provider: string;
  providerRef: string | null;
  amountSatang: number;
  currency: string;
  status: PaymentStatus;
  webhookLog: string | null;
  /**
   * ระบบตั้งใจคืนเงินรายการนี้แต่ยังคืนไม่สำเร็จ (migrations/0020) — เช่นรายการที่จ่ายซ้ำ
   * แถวที่ติดธงนี้ไม่ใช่เงินที่ทำให้ได้นัด และไม่นับเป็นรายได้แม่หมอ
   */
  refundDue?: boolean;
  createdAt: number;
  updatedAt: number;
}

interface RawPaymentRow {
  id: string;
  booking_id: string | null;
  order_id: string | null;
  user_id: string | null;
  ticket_id: string | null;
  provider: string;
  provider_ref: string | null;
  amount_satang: number;
  currency: string;
  status: string;
  webhook_log: string | null;
  refund_due?: number | null;
  created_at: number;
  updated_at: number;
}

function mapRowToPayment(row: RawPaymentRow): PaymentRecord {
  return {
    id: row.id,
    bookingId: row.booking_id,
    orderId: row.order_id ?? null,
    userId: row.user_id ?? null,
    ticketId: row.ticket_id,
    provider: row.provider,
    providerRef: row.provider_ref,
    amountSatang: row.amount_satang,
    currency: row.currency,
    status: row.status as PaymentStatus,
    webhookLog: row.webhook_log,
    refundDue: Number(row.refund_due ?? 0) === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface CreatePaymentInput {
  /** การจองแม่หมอ — เว้นไว้สำหรับรายการเติมเครดิต */
  bookingId?: string | null;
  /** เลขคำสั่งซื้อของเส้นทางเติมเครดิต */
  orderId?: string | null;
  /** เจ้าของรายการ — ต้องส่งมาเสมอสำหรับเส้นทางที่ผูกกับบัญชีผู้ใช้ */
  userId?: string | null;
  ticketId?: string;
  provider?: string;
  providerRef?: string;
  amountSatang: number;
  currency?: string;
}

/**
 * สร้างรายการชำระเงินใหม่ (สถานะเริ่มต้น: pending)
 */
export async function createPaymentRecord(input: CreatePaymentInput): Promise<PaymentRecord> {
  const db = await getAppDB();
  const id = `pay_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
  const now = Date.now();
  const provider = input.provider || "stripe";
  const currency = input.currency || "THB";

  const payment: PaymentRecord = {
    id,
    bookingId: input.bookingId ?? null,
    orderId: input.orderId ?? null,
    userId: input.userId ?? null,
    ticketId: input.ticketId || null,
    provider,
    providerRef: input.providerRef || null,
    amountSatang: Math.round(input.amountSatang),
    currency,
    status: "pending",
    webhookLog: null,
    refundDue: false,
    createdAt: now,
    updatedAt: now,
  };

  await db
    .prepare(
      `INSERT INTO payments (
        id, booking_id, order_id, user_id, ticket_id, provider, provider_ref, amount_satang, currency, status, webhook_log, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      payment.id,
      payment.bookingId,
      payment.orderId,
      payment.userId,
      payment.ticketId,
      payment.provider,
      payment.providerRef,
      payment.amountSatang,
      payment.currency,
      payment.status,
      payment.webhookLog,
      payment.createdAt,
      payment.updatedAt
    )
    .run();

  return payment;
}

/**
 * ดึงข้อมูลการชำระเงินด้วย ID
 */
async function getPaymentById(id: string): Promise<PaymentRecord | null> {
  const db = await getAppDB();
  const row = await db
    .prepare("SELECT * FROM payments WHERE id = ? LIMIT 1")
    .bind(id)
    .first<RawPaymentRow>();

  return row ? mapRowToPayment(row) : null;
}

/**
 * อัปเดตสถานะการชำระเงิน (เช่น เมื่อได้รับ Webhook สำเร็จ)
 */
export async function updatePaymentStatus(
  id: string,
  status: PaymentStatus,
  options?: { providerRef?: string; webhookLog?: string }
): Promise<PaymentRecord | null> {
  const db = await getAppDB();
  const now = Date.now();

  const payment = await getPaymentById(id);
  if (!payment) return null;

  const newProviderRef = options?.providerRef || payment.providerRef;
  const newLog = options?.webhookLog || payment.webhookLog;

  await db
    .prepare(
      "UPDATE payments SET status = ?, provider_ref = ?, webhook_log = ?, updated_at = ? WHERE id = ?"
    )
    .bind(status, newProviderRef, newLog, now, id)
    .run();

  return getPaymentById(id);
}
