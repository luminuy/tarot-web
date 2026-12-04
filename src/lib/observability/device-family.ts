/**
 * ชนิดเครื่องแบบหยาบจาก User-Agent (ไม่มีข้อมูลส่วนตัว) — ใช้กับสถิติ INP ผู้ใช้จริง
 * (ย้ายมาจาก `marketplace/call-metrics.ts` ตอนถอดระบบวิดีโอคอลแม่หมอ 2026-12-04)
 */
/** ระบบ-เบราว์เซอร์ (แยกเบราว์เซอร์ในแอป LINE/Facebook ซึ่งคนไทยเปิดลิงก์ผ่านบ่อย) */
export function deviceFamily(ua: string | null | undefined): string {
  const s = ua ?? "";
  const os = /iPhone|iPad|iPod/i.test(s)
    ? "ios"
    : /Android/i.test(s)
      ? "android"
      : /Macintosh|Mac OS X/i.test(s)
        ? "mac"
        : /Windows/i.test(s)
          ? "windows"
          : "other";
  const browser = /\bLine\//i.test(s)
    ? "line"
    : /FBAN|FBAV|FB_IAB/i.test(s)
      ? "facebook"
      : /SamsungBrowser/i.test(s)
        ? "samsung"
        : /Edg\//i.test(s)
          ? "edge"
          : /Firefox|FxiOS/i.test(s)
            ? "firefox"
            : /Chrome|CriOS/i.test(s)
              ? "chrome"
              : /Safari/i.test(s)
                ? "safari"
                : "other";
  return `${os}-${browser}`;
}
