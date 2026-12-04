/**
 * 🗃️ เลขคำสั่งซื้อของระบบที่ถอดออกไปแล้ว — ใช้แยกประเภท "รายการเงินเก่า" ในรายงานแอดมินและตอนคืนเงิน
 *
 * ปรึกษาแม่หมอและ Reader Studio ถูกถอดออกจากเว็บ 2026-12-04 (เจ้าของสั่ง "เอาปรึกษาแม่หมอออกไปเลย ไม่ได้ใช้แล้ว")
 * ตาราง D1 และแถว `payments` เก่ายังอยู่ครบ (ไม่ลบประวัติการเงิน) — ไฟล์นี้เก็บแค่สิ่งที่จำเป็นต่อการอ่านแถวเก่า
 * ค่าปรึกษาแม่หมอดูจาก `payments.ticket_id` ที่ไม่ว่าง · บัตรผ่าน Reader Studio ดูจากเลขที่ขึ้นต้นด้วย `stp_`
 */
export const STUDIO_PASS_ORDER_PREFIX = "stp_";

export function isLegacyStudioPassOrder(orderId: string | null | undefined): boolean {
  return typeof orderId === "string" && /^stp_[0-9a-f]{16}$/.test(orderId);
}
