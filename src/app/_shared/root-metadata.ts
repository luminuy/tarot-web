import type { Metadata, Viewport } from "next";

import { buildAlternates, ENGLISH_INDEXABLE, OG_IMAGE_ALT, OG_IMAGE_URL } from "@/lib/config/site";
import type { Locale } from "@/lib/i18n/types";

/**
 * 🏷️ metadata ระดับรากที่ "จริงกับทุกหน้าในเว็บ" — แหล่งความจริงเดียว
 * ===========================================================================
 * ใช้ร่วมกันสามที่: root layout ไทย · root layout อังกฤษ · `astro/layouts/BaseLayout.astro`
 *
 * ทำไมต้องแยกออกมา
 * ---------------
 * ตั้งแต่หน้าเนื้อหาย้ายไปเรนเดอร์ด้วย Astro ค่าพวกนี้ต้องถูกเขียนออกมาโดยเครื่องมือ
 * **สองตัว** ถ้าปล่อยให้แต่ละที่ประกาศเอง วันหนึ่งจะเพี้ยนกันโดยไม่มีใครรู้
 * (เช่น เว็บครึ่งหนึ่งมี `max-image-preview:large` อีกครึ่งไม่มี — Google จะเห็น
 *  สองมาตรฐานในเว็บเดียวกันโดยที่ไม่มีด่านไหนจับได้เลย)
 *
 * ⚠️ ห้ามใส่ของที่ "จริงเฉพาะบางหน้า" ลงในไฟล์นี้ (เช่น `title` · `openGraph` ของหน้า)
 */

/** ต่อท้ายทุก title ของหน้าย่อย — `astro/lib/metadata.ts` ใช้ค่าเดียวกันนี้ */
export const TITLE_TEMPLATE = "%s · SeerTarot";

/**
 * title ของหน้าที่ **ไม่ได้ประกาศ title ของตัวเอง** (ตอนนี้มีหน้าเดียวคือหน้าแรก)
 *
 * ⚠️ ค่านี้ไม่ผ่านแม่แบบ `TITLE_TEMPLATE` — Next ใช้ `title.default` ตรง ๆ
 *    ถ้าเผลอต่อ " · SeerTarot" ให้อีกรอบ จะกลายเป็นชื่อแบรนด์ซ้ำสองครั้งในหน้าเดียว
 *    (ด่าน `test-meta-length` มีข้อตรวจ "ชื่อแบรนด์ซ้ำสองรอบใน title" ไว้แล้ว)
 * GSC 2026-11-03: คนค้นหน้าแรกด้วย "ไพ่ทาโร่" มากกว่า "ไพ่ทาโรต์" ราว 10 เท่า (ดูดวงไพ่ทาโร่ 40 · เว็บไพ่ทาโร่ 40 · ดูไพ่ทาโร่ 35
 *    เทียบ ดูดวงไพ่ทาโรต์ 4) ➔ title ใช้ "ไพ่ทาโร่" · description มีทั้งสองแบบ · แก้ต้องแก้ทั้ง 4 จุด (ที่นี่ · OG · Twitter · home.tsx)
 */
export const ROOT_TITLE_DEFAULT: Record<"th" | "en", string> = {
  th: "ดูดวงไพ่ยิปซี ไพ่ทาโร่ออนไลน์ ฟรี · เปิดไพ่กับ Selene",
  en: "Free Online Tarot Reading With Selene, an AI Tarot Reader",
};

// ชื่อเดียวกับ Organization/WebSite ใน JSON-LD (B3-12)
const SITE_AUTHORS: Metadata["authors"] = [{ name: "SeerTarot" }];
const SITE_CREATOR = "SeerTarot";
const SITE_PUBLISHER = "SeerTarot";

export const SITE_ICONS: Metadata["icons"] = {
  icon: [
    { url: "/icon.svg", type: "image/svg+xml" },
    { url: "/favicon.ico", sizes: "any" },
  ],
  apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
};

const SITE_ROBOTS: Metadata["robots"] = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-video-preview": -1,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
};

/**
 * robots ระดับรากแยกภาษา — ต้นไม้อังกฤษเป็น `noindex, follow` เมื่อ `ENGLISH_INDEXABLE` ปิด
 * (หน้ายังเปิดได้ · Google ยังเดินลิงก์ต่อได้ · ใช้ทั้ง `(en)/layout.tsx` และ `BaseLayout.astro`)
 */
export const ROOT_ROBOTS: Record<"th" | "en", Metadata["robots"]> = {
  th: SITE_ROBOTS,
  en: ENGLISH_INDEXABLE ? SITE_ROBOTS : { index: false, follow: true },
};

/**
 * 🔑 คำค้นระดับรากของแต่ละภาษา — หน้าย่อยที่ไม่ประกาศ `keywords` ของตัวเองจะได้ชุดนี้
 *
 * ⚠️ Next ผสาน `keywords` จาก root layout ให้หน้าย่อยโดยอัตโนมัติ
 *    `BaseLayout.astro` จึงต้องผสานให้เหมือนกัน ไม่งั้นหน้าที่ย้ายมา Astro
 *    จะ **หายไปหนึ่งแท็กเทียบกับตอนอยู่กับ Next** โดยไม่มีใครเห็น
 *    (เจอจริงตอนย้าย `/spreads` และ `/spreads/topic/*` — จับได้ด้วยการ diff กับบิลด์เดิม)
 */
export const ROOT_KEYWORDS: Record<"th" | "en", string[]> = {
  th: [
    "ดูดวงไพ่ยิปซี",
    "ไพ่ยิปซี",
    "เปิดไพ่ยิปซี",
    "ดูดวงไพ่ยิปซีฟรี",
    "ไพ่ยิปซีรายวัน",
    "ไพ่ยิปซีรายเดือน",
    "ไพ่ยิปซีความรัก",
    "ดูดวงไพ่ทาโรต์",
    "ไพ่ทาโรต์",
    "ความหมายไพ่ยิปซี 78 ใบ",
    "แม่หมอ AI",
    "SeerTarot",
  ],
  en: [
    "free tarot reading",
    "online tarot",
    "tarot card meanings",
    "rider waite tarot",
    "AI tarot reader",
    "tarot spreads",
    "daily tarot",
    "love tarot reading",
    "78 tarot cards",
    "SeerTarot",
  ],
};



/**
 * 📄 คำอธิบายและ canonical/hreflang ระดับราก
 *
 * ⚠️ Next ให้หน้าย่อยที่ไม่ได้ประกาศเองสืบทอดสองช่องนี้ไปด้วย — หน้าเดียวในเว็บที่เข้าข่าย
 *    คือห้องแชท (`/reading/chat`) ซึ่งประกาศแค่ `title` กับ `robots: noindex`
 * ⚠️ ข้อความทั้งสองชุดต้อง **คัดลอกมาจาก root layout เดิมแบบเป๊ะทุกตัวอักษร** ห้ามเขียนใหม่เอง
 *    (รอบแรกเผลอเขียนข้อความอังกฤษขึ้นเองแล้วมันยาวเกินเพดาน SERP จน CI ตก — ดู INC ล่าสุด)
 *
 *    ถ้าไม่ผสานให้เหมือนกัน หน้านั้นจะไม่มี `description` และ `canonical` เลย
 *    (หน้า noindex อยู่แล้วก็จริง แต่ "เหมือนเดิมเป๊ะ" สำคัญกว่าความเห็นของเราตอนย้ายบ้าน
 *     ถ้าจะแก้ให้ดีขึ้นกว่าเดิม ให้แก้เป็นงานแยกที่ตั้งใจ ไม่ใช่ผลข้างเคียงของการย้าย)
 */
export const ROOT_DESCRIPTION: Record<"th" | "en", string> = {
  th: "ดูดวงไพ่ยิปซี ไพ่ทาโร่ (ไพ่ทาโรต์) ออนไลน์ฟรี สับไพ่และหยิบไพ่ด้วยมือคุณเอง 78 ใบ ให้ Selene ทำนายสดทีละใบ มีผัง 26 แบบ ทั้งรายวัน ความรัก การงาน การเงิน",
  en: "Free online tarot reading with the original 1909 Rider-Waite deck. Shuffle and draw all 78 cards yourself, then read a live AI interpretation.",
};

export const ROOT_ALTERNATES: Record<"th" | "en", Metadata["alternates"]> = {
  th: buildAlternates("/", { locale: "th", englishTwin: true }),
  en: buildAlternates("/", { locale: "en", englishTwin: true }),
};

/**
 * 🖼️ Open Graph / Twitter ระดับรากของแต่ละภาษา
 *
 * ⚠️ Next ให้หน้าย่อยที่ **ไม่ได้ประกาศ `openGraph` ของตัวเอง** สืบทอดชุดนี้ไปทั้งก้อน
 *    (ถ้าหน้าย่อยประกาศเอง จะ **แทนที่ทั้งก้อน** ไม่ผสานทีละฟิลด์ — ดู `buildAlternates` ใน site.ts)
 *    `BaseLayout.astro` จึงต้องผสานแบบ "ทั้งก้อน" เหมือนกันเป๊ะ
 *    ถ้าลืม หน้าอย่าง `/reading/chat` ที่ไม่ได้ประกาศเองจะ **ไม่มีภาพแชร์เลย**
 *    (เจอจริงตอนย้ายห้องแชท — ด่าน `test-og-images` จับได้)
 */
export const ROOT_OPEN_GRAPH: Record<"th" | "en", Metadata["openGraph"]> = {
  th: {
    type: "website",
    locale: "th_TH",
    siteName: "SeerTarot",
    title: "ดูดวงไพ่ยิปซี ไพ่ทาโร่ออนไลน์ ฟรี · เปิดไพ่กับ Selene",
    description:
      "สับไพ่และเลือกหยิบไพ่ 78 ใบด้วยมือคุณเอง ให้ Selene แม่หมอ AI อ่านความหมายทีละใบ สุ่มจริง ตรวจสอบได้",
    images: [{ url: OG_IMAGE_URL, width: 1200, height: 630, alt: OG_IMAGE_ALT }],
  },
  en: {
    type: "website",
    locale: "en_US",
    siteName: "SeerTarot",
    title: "Free Online Tarot Reading · Shuffle & Draw With Selene, an AI Tarot Reader",
    description:
      "Shuffle and draw all 78 Rider-Waite cards with your own hand, then read a live card-by-card interpretation — truly random and verifiable.",
    images: [{ url: OG_IMAGE_URL, width: 1200, height: 630, alt: OG_IMAGE_ALT }],
  },
};

export const ROOT_TWITTER: Record<"th" | "en", Metadata["twitter"]> = {
  th: {
    card: "summary_large_image",
    title: "ดูดวงไพ่ยิปซี ไพ่ทาโร่ออนไลน์ ฟรี · เปิดไพ่กับ Selene",
    description: "ดูดวงไพ่ทาโรต์ออนไลน์ สับไพ่และเลือกหยิบไพ่ด้วยมือคุณเอง สุ่มจริง ตรวจสอบได้",
    images: [OG_IMAGE_URL],
  },
  en: {
    card: "summary_large_image",
    title: "Free Online Tarot Reading · Shuffle & Draw With Selene, an AI Tarot Reader",
    description: "Draw all 78 Rider-Waite cards yourself and read a live, provably fair interpretation.",
    images: [OG_IMAGE_URL],
  },
};

/**
 * ช่องที่ root layout ทั้งสองภาษาประกาศเหมือนกันทุกตัว — หน้าย่อยทับได้ทีละช่องตามปกติ
 * (Next ผสาน metadata ของ layout กับของหน้าแบบทีละฟิลด์ · `BaseLayout.astro` ทำแบบเดียวกัน)
 */
export const ROOT_SHARED_METADATA: Metadata = {
  authors: SITE_AUTHORS,
  creator: SITE_CREATOR,
  publisher: SITE_PUBLISHER,
  robots: SITE_ROBOTS,
};

/** โค้ดยืนยันความเป็นเจ้าของใน Google Search Console (ประกาศเฉพาะต้นไม้ไทยตามเดิม) */
export const GOOGLE_SITE_VERIFICATION = "google2c921e9d8c8c3a55";

export const SITE_THEME_COLOR = "#FAF7F2";

export const SITE_VIEWPORT: Viewport = {
  themeColor: SITE_THEME_COLOR,
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

/** ข้อความ `content` ของ `<meta name="viewport">` ที่ Next เขียนออกมาจาก `SITE_VIEWPORT` */
export const VIEWPORT_CONTENT =
  "width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover";

/**
 * ฟอนต์ที่ทุกหน้าพรีโหลด (แยกตามภาษาของหน้า) — ต้องเป็นชุดย่อยของ `@font-face` ใน `globals.css`
 *
 * 🔴 บทเรียน T-22: ของเดิมพรีโหลดครบทั้ง 4 ไฟล์ (รวม 67,828 B) ทุกหน้า
 * ทั้งสี่ถูกขอด้วยลำดับความสำคัญสูงสุด **ก่อนภาพทุกใบ** บนการเชื่อมต่อที่ต้องโหลด
 * สไตล์ชีต 22 KB พร้อมกันด้วย — เป็นการแย่งแบนด์วิดท์กับภาพที่เป็น LCP จริง
 *
 * ตอนนี้เหลือเฉพาะน้ำหนักปกติของทั้งสองตระกูล ซึ่งครอบ "เนื้อความ" ที่กินพื้นที่
 * มากที่สุดในทุกหน้า · น้ำหนักหนา (700/600) ใช้กับหัวข้อซึ่งมีพื้นที่น้อยกว่ามาก
 *
 * ⚠️ `globals.css` ประกาศฟอนต์สำรองที่ชดเชยเมตริกไว้ (`ascent-override` · `size-adjust`)
 * แต่ค่าชุดนั้นคำนวณจาก **น้ำหนักปกติ** เท่านั้น — น้ำหนักหนาจึงอยู่ใน `FONT_PRELOADS_LOW` ข้างล่าง
 */
export const FONT_PRELOADS: Record<Locale, readonly string[]> = {
  /*
   * 🎨 SeerTarot UI 2.0 (คลื่น 3 · 2026-10-12): หัวข้อ h1–h3 ทั้งเว็บใช้ Anuphan 500 — h1 คือตัว LCP ของหลายหน้า
   * จึงพรีโหลดลำดับปกติ · Noto Serif Thai 400 ย้ายไป `FONT_PRELOADS_LOW` (เหลือเป็นฟอนต์เนื้อความบางจุด)
   *
   * ✂️ แยกไฟล์ไทย/ละติน (2026-10-27 · ISSUE-048) — เหตุผลอยู่ใน `globals.css` และ `scripts/subset-fonts.py`
   * หน้าไทยต้องมีทั้งสองไฟล์ (ช่องว่าง ตัวเลข คำอังกฤษอยู่ในไฟล์ละติน) · หน้าอังกฤษพรีโหลดแค่ละติน
   * ไทย 7,824 + 12,016 + 9,316 + 7,816 = 36,972 B · อังกฤษ 12,016 + 7,816 = 19,832 B ≤ งบ 40,000 B (`test-bundle-budget`)
   */
  th: [
    "/fonts/anuphan-500-thai.woff2",
    "/fonts/anuphan-500-latin.woff2",
    "/fonts/sarabun-400-thai.woff2",
    "/fonts/sarabun-400-latin.woff2",
  ],
  en: ["/fonts/anuphan-500-latin.woff2", "/fonts/sarabun-400-latin.woff2"],
};

/**
 * ฟอนต์น้ำหนักหนา (หัวข้อ · ปุ่ม) — พรีโหลดด้วย `fetchpriority="low"` (INC-0244)
 *
 * ไม่พรีโหลดเลย = หัวข้อกระพริบ **ทุกครั้งที่เปลี่ยนหน้า** ไม่ใช่แค่ครั้งแรก:
 * ฟอนต์ที่ไม่ได้พรีโหลดถูกขอตอนเบราว์เซอร์คำนวณสไตล์เจอตัวหนังสือที่ใช้มัน ซึ่งช้ากว่าเฟรมแรกเสมอ
 * แม้ไฟล์จะอยู่ในแคชแล้วก็ตาม · หัวข้อจึงวาดด้วย Arial ตัวหนา (กว้างกว่าของจริง ค่าชดเชยไม่ครอบ)
 * ➔ ฟอนต์จริงมาถึง ➔ หัวข้อตัดบรรทัดใหม่ เนื้อหาใต้หัวข้อกระโดด 20–30px
 * วัดจริง (Chromium จำลอง Pixel 7 · ค่าเฟรมที่ไม่อยู่ระหว่างหน้าเก่ากับหน้าสุดท้าย):
 * `/en/cards` 7.8 ➔ 0.2 · `/en/daily` 12 ➔ 1.1 · `/cards` 2.0 ➔ 0.2 · `/about` 1.9 ➔ 0
 *
 * ทำไมเป็น `low` ไม่ใช่รวมเข้า `FONT_PRELOADS` — บทเรียน T-22 ข้างบนยังจริง: เข้าเว็บครั้งแรก
 * ต้องไม่แย่งคิวกับภาพ LCP · ครั้งต่อไปไฟล์มาจากแคช ลำดับความสำคัญไม่มีผล จึงได้ทั้งสองทาง
 * (ด่าน `test-bundle-budget` ไม่นับรายการ `low` ในงบฟอนต์ที่แย่งคิว LCP)
 * ⚠️ ห้ามถอดออกโดยไม่วัดการกระพริบตอนเปลี่ยนหน้าบนมือถือมาเทียบ
 */
export const FONT_PRELOADS_LOW: Record<Locale, readonly string[]> = {
  th: [
    "/fonts/noto-serif-thai-400-thai.woff2",
    "/fonts/noto-serif-thai-400-latin.woff2",
    "/fonts/noto-serif-thai-700-thai.woff2",
    "/fonts/noto-serif-thai-700-latin.woff2",
    "/fonts/sarabun-600-thai.woff2",
    "/fonts/sarabun-600-latin.woff2",
  ],
  en: [
    "/fonts/noto-serif-thai-400-latin.woff2",
    "/fonts/noto-serif-thai-700-latin.woff2",
    "/fonts/sarabun-600-latin.woff2",
  ],
};

/**
 * หน้าที่ **ไม่** พรีโหลด `FONT_PRELOADS_LOW` — หน้าแรกสองภาษาเท่านั้น (2026-10-26)
 *
 * PSI มือถือหน้าแรก 75 (FCP 2.7s · LCP 4.7s · ตัว LCP คือ h1 · Render Delay กินเกือบทั้งหมด)
 * วัดแล้ว `fetchpriority="low"` **ไม่ได้ทำให้ไฟล์ไปต่อคิวหลัง** — ทั้งสามไฟล์ถูกขอพร้อม CSS ตั้งแต่ ms แรก
 * แล้วมาถึงกลางการคำนวณสไตล์/เลย์เอาต์เฟรมแรก (ก้อนเดียว ~790 ms ที่ CPU ×4) ➔ เฟรมแรกต้องจัดตัวหนังสือใหม่ก่อนวาด
 * วัดจริง (Chromium จำลองมือถือ 412px · CPU ×4 · 4G ช้า · median 5 รอบ):
 *   พรีโหลด 5 ไฟล์ ➔ FCP 2,440 · LCP 2,440 · งานเฟรมแรก 787 ms · CLS 0.003
 *   ตัดชุด low ทิ้ง ➔ FCP 1,556 · LCP 1,860 · งานเฟรมแรก 469 ms · CLS 0.003 (h1 ยังเป็น LCP ด้วยฟอนต์จริง)
 *   เปลี่ยนหน้า /cards ➔ / (ฟอนต์อยู่ในแคช · เรื่องที่ INC-0244 กลัว): CLS 0.004 เท่ากันทั้งสองแบบ (มาจากแถบเลื่อนคำ ไม่ใช่ฟอนต์)
 * หน้าอื่นคงชุด low ไว้ตาม INC-0244 — หัวข้อของหน้าเหล่านั้นใช้น้ำหนักหนาเต็มจอแรก ส่วนหน้าแรกใช้แค่โลโก้กับชิปเล็ก
 * ⚠️ จะเพิ่มหน้าในรายการนี้ต้องวัดสองด้านแบบเดียวกัน (เข้าครั้งแรก + เปลี่ยนหน้าเข้ามา) · ด่าน `test-render-parity` เฝ้าทั้งสองทาง
 */
export const FONT_PRELOADS_LOW_SKIP_ROUTES: readonly string[] = ["/", "/en"];
