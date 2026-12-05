import { getAppDB } from "@/lib/platform/db";
import { orderIdOfPaymentRow, purchaseGrantReason, type PaymentRowForGrant } from "@/lib/entitlement/purchase";
import { recordEvent } from "@/lib/stats/record";
import { isLegacyStudioPassOrder } from "@/lib/marketplace/legacy-orders";

/**
 * 💸 คืนเงินที่เกิดนอกระบบเรา (กดคืนในแดชบอร์ด Stripe) ➔ ถอนสิ่งที่ลูกค้าได้จากเงินก้อนนั้น
 * ===========================================================================
 * เจ้าของแจ้ง (2026-10-03): คืนเงินลูกค้าในแดชบอร์ด Stripe แล้ว แต่รอบดูดวงที่ซื้อยังอยู่ครบ
 * สาเหตุ: เว็บไม่เคยฟัง event คืนเงินเลย — รู้แค่ตอน "จ่ายแล้ว" แถว payments จึงค้าง `paid` ตลอดไป
 *
 *   เติมรอบดูดวง ➔ ตั้ง `user_bonus.granted = 0` ของแถวการซื้อนั้น (กุญแจ `purchase_<orderId>` เดิม)
 *                  รอบที่ใช้ไปแล้วก่อนคืนเงินไม่ถูกเรียกคืน (ยอดคงเหลือไม่ติดลบ — ตัวคำนวณตัดที่ 0)
 *                  กุญแจเดิมยังอยู่ ➔ webhook จ่ายเงินที่ยิงซ้ำมาภายหลังแจกคืนไม่ได้ (ON CONFLICT DO NOTHING)
 *   ค่าปรึกษาแม่หมอ / บัตรผ่าน Reader Studio ➔ ระบบทั้งสองถูกถอดออกแล้ว (2026-12-04 · WORK_LOG รอบ 363)
 *                  รายการเก่าที่ถูกคืนเงินแค่เปลี่ยนสถานะเป็น refunded ไม่มีอะไรให้ถอนต่อ
 *
 * idempotent: จองแถวด้วย `UPDATE ... WHERE status = 'paid'` — คืนเงินที่ระบบเราเป็นคนคืนเอง
 * (สถานะเป็น refunded อยู่แล้ว) หรือ event ซ้ำ จะได้ changes = 0 แล้วไม่ทำอะไร
 * ⚠️ คืนบางส่วน (partial) ไม่ถอนอัตโนมัติ — ต้องตัดสินใจเป็นราย ๆ ไป (แจ้งผ่านสถิติ)
 */
export type GatewayRefundResult = "credits_revoked" | "marked_refunded" | "already";

export async function applyGatewayRefund(paymentId: string): Promise<GatewayRefundResult> {
  const db = await getAppDB();
  const claim = await db
    .prepare("UPDATE payments SET status = 'refunded', refund_due = 0, updated_at = ? WHERE id = ? AND status = 'paid'")
    .bind(Date.now(), paymentId)
    .run();
  if ((claim.meta?.changes ?? 0) === 0) return "already";

  const row = await db
    .prepare(
      `SELECT id, order_id, booking_id, user_id, ticket_id, amount_satang, currency, status, provider
         FROM payments WHERE id = ? LIMIT 1`
    )
    .bind(paymentId)
    .first<PaymentRowForGrant>();
  if (!row) return "marked_refunded";

  // ค่าปรึกษาแม่หมอ (ระบบถอดแล้ว) — ปิดเรื่องเงินอย่างเดียว
  if (row.ticket_id) return "marked_refunded";

  const orderId = orderIdOfPaymentRow(row);
  // บัตรผ่าน Reader Studio (ระบบถอดแล้ว) — ปิดเรื่องเงินอย่างเดียว
  if (isLegacyStudioPassOrder(orderId)) return "marked_refunded";
  if (row.user_id && orderId) {
    await db
      .prepare("UPDATE user_bonus SET granted = 0 WHERE user_id = ? AND reason = ?")
      .bind(row.user_id, purchaseGrantReason(orderId))
      .run();
    recordEvent("purchase_refund_revoked");
    return "credits_revoked";
  }
  return "marked_refunded";
}
