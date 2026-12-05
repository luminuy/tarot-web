import type { Locale } from "@/lib/i18n/types";

/**
 * 🌐 โดเมนหลักของเว็บ — แหล่งความจริงเดียว (Single Source of Truth)
 * ---------------------------------------------------------------------------
 * บทเรียน: ก่อนหน้านี้โดเมนถูกฮาร์ดโค้ดกระจายอยู่ 9 ไฟล์ (metadata, sitemap, robots,
 * allowlist ความปลอดภัย, อีเมล, ลิงก์แชร์) พอเปลี่ยนโดเมนจริงต้องไล่แก้ทีละจุด
 * และมีโอกาสตกหล่นจนลิงก์ในอีเมล/OAuth ชี้ผิดโดเมน
 *
 * ⚠️ เปลี่ยนโดเมนในอนาคต → แก้ `SITE_DOMAIN` ที่ไฟล์นี้ที่เดียว
 *
 * หมายเหตุเรื่อง `APP_ORIGIN`:
 * ค่าคงที่ในไฟล์นี้ถูกฝังตอน build (metadata / sitemap / robots ต้องใช้ตั้งแต่ตอน build)
 * ส่วนการประกอบลิงก์ตอน runtime (อีเมลยืนยัน, ตั้งรหัสผ่านใหม่, OAuth redirect_uri)
 * จะให้ secret `APP_ORIGIN` ทับได้เสมอ — ดู `src/lib/security/app-origin.ts`
 */

import { SITE_DOMAIN, SITE_ORIGIN, SITE_NAME_TH } from "./site-constants";
export { SITE_DOMAIN, SITE_ORIGIN, SITE_NAME_TH };

/**
 * 🖼️ ภาพพรีวิวตอนแชร์ลิงก์ (Open Graph / Twitter Card) — 1200×630 (~1.91:1)
 * ⚠️ ห้ามชี้ไปที่ภาพไพ่ใน `/cards/` เด็ดขาด ภาพไพ่เป็นแนวตั้ง 825×1429
 * Facebook / LINE / X จะครอบตัดกลางภาพจนอ่านไม่ออกทุกครั้งที่มีคนแชร์
 * สร้างไฟล์ใหม่ได้ด้วย `npm run og:image` (scripts/generate-og-image.py)
 * ทุกหน้าที่ประกาศ `openGraph` ของตัวเองต้องใส่ `images` ด้วยเสมอ —
 * Next.js **แทนที่** อ็อบเจกต์ openGraph ทั้งก้อน ไม่ได้ผสานทีละฟิลด์
 */
/**
 * ☁️ ชื่อคลาวด์ Cloudinary — ค่าเริ่มต้นที่ฝังไว้ในโค้ด (ไม่ใช่ความลับ)
 * ---------------------------------------------------------------------------
 * ⚠️ บทเรียน INC (ภาพแชร์ 299 หน้าตายเงียบ):
 * `NEXT_PUBLIC_*` ถูกฝังตอน `next build` เท่านั้น ค่าใน `wrangler.jsonc` เป็น var
 * ของ Worker ตอน **runtime** จึงไม่ถึงขั้น build เลย · ผลคือ CI build โดยไม่มีค่านี้
 * แล้ว `buildCloudinaryShareImageUrl()` คืน null → ทุกหน้าถอยไป `og/default.png`
 * เหมือนกันหมด 309 หน้า ทั้ง ๆ ที่ระบบประกอบภาพทำงานได้สมบูรณ์
 *
 * cloud name ไม่ใช่ความลับ — มันโผล่อยู่ใน URL ภาพทุกใบที่ส่งให้เบราว์เซอร์อยู่แล้ว
 * (`https://res.cloudinary.com/<cloud name>/...`) และถูก commit ไว้ใน `wrangler.jsonc`
 * มาก่อนแล้ว · ฝังเป็นค่าเริ่มต้นตรงนี้เพื่อไม่ให้ระบบภาพแชร์ตายเงียบอีกเมื่อลืมตั้ง env
 * ที่ใดที่หนึ่ง · ยัง override ด้วย `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` ได้ตามเดิม
 */
export const DEFAULT_CLOUDINARY_CLOUD_NAME = "xtgpasdc" as const;

export const OG_IMAGE_URL = `${SITE_ORIGIN}/og/default.png` as const;
export const OG_IMAGE_ALT = "SeerTarot · ดูดวงไพ่ทาโรต์ออนไลน์ 1909 Rider-Waite";


/**
 * 🔗 โปรไฟล์ทางการของแบรนด์บนแพลตฟอร์มอื่น — แหล่งความจริงเดียว
 *
 * ใช้ 2 ที่: ปุ่มลอย LINE · Facebook · TikTok (`SocialFloatingButtons`) และ `Organization.sameAs`
 * ใน JSON-LD ที่ `RootHtml.tsx` — **ต้องเป็นค่าเดียวกันเสมอ**
 *
 * ⚠️ `sameAs` คือช่องที่ Google กับเครื่องมือ AI ใช้ยืนยันว่า "เว็บนี้กับบัญชีนั้นคือเจ้าเดียวกัน"
 * ถ้าใส่ URL ที่ไม่มีจริงหรือไม่ใช่ของเรา จะกลายเป็นสัญญาณตัวตนที่ผิด แย่กว่าไม่ใส่
 * ➔ เพิ่มได้เฉพาะบัญชีที่ **เปิดสาธารณะจริงและเป็นของโปรเจกต์นี้** เท่านั้น
 *
 * ยังขาดอีกหลายช่องตามแผน Omnichannel (Instagram · Threads · X)
 * เติมเมื่อเจ้าของยืนยัน URL จริงแล้วเท่านั้น ห้ามเดา
 *
 * 2026-09-30: เจ้าของส่ง Facebook เพจ "SeerTarot ดูดวงไพ่ยิปซี" + LINE OA `@227pwqtl` (ลิงก์ `lin.ee/zVthwqS`)
 * ตรวจแล้วเปิดได้จริงทั้งคู่ · LINE ใช้ URL เต็มของ line.me (ปลายทางของ lin.ee) เพราะคงที่กว่าลิงก์ย่อ
 */
export const BRAND_SOCIAL_PROFILES = [
  "https://www.tiktok.com/@seerada.tarot",
  "https://www.facebook.com/profile.php?id=61594873953953",
  "https://line.me/R/ti/p/@227pwqtl",
] as const;

/** ช่องทางติดตามที่โชว์ให้ผู้ใช้กด (หน้าติดต่อ · ท้ายเว็บ) — ดึงจาก `BRAND_SOCIAL_PROFILES` ที่เดียว */
export const BRAND_SOCIAL_LINKS = [
  { name: "LINE", handle: "@227pwqtl", url: BRAND_SOCIAL_PROFILES[2] },
  { name: "Facebook", handle: "SeerTarot ดูดวงไพ่ยิปซี", url: BRAND_SOCIAL_PROFILES[1] },
  { name: "TikTok", handle: "@seerada.tarot", url: BRAND_SOCIAL_PROFILES[0] },
] as const;

/** อีเมลผู้ส่งเริ่มต้น (ทับได้ด้วย env `EMAIL_FROM` เมื่อ verify โดเมนกับผู้ให้บริการอีเมลแล้ว) */
export const DEFAULT_EMAIL_FROM = `แม่หมอทาโรต์ <noreply@${SITE_DOMAIN}>`;

/**
 * อีเมลรับเรื่อง — ใช้เป็น `Reply-To` ของอีเมลระบบทุกฉบับ เพื่อให้ผู้ใช้กด "ตอบกลับ"
 * จาก noreply แล้วมีปลายทางจริง · ต้องตั้ง Cloudflare Email Routing forward เข้ากล่องจริง
 * (ดู `docs/plans/CLOUDFLARE_FREE_STACK.md` §Wave 1-2) · ทับได้ด้วย env `SUPPORT_EMAIL`
 */
export const DEFAULT_SUPPORT_EMAIL = `support@${SITE_DOMAIN}`;

/**
 * host ที่ถือว่าเป็น "เว็บเรา" — ใช้ทั้ง allowlist กันปลอม host และกันดูดเนื้อหา
 * รวม `www.` และโดเมน preview ของ Cloudflare (`*.workers.dev`) กับเครื่อง dev
 */
export const SITE_HOSTS: readonly string[] = [
  SITE_DOMAIN,
  `www.${SITE_DOMAIN}`,
  "localhost:3000",
  "127.0.0.1:3000",
];

/** true ถ้า hostname (ไม่รวมพอร์ต) เป็นของเว็บเราเอง */
export function isOwnHostname(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === SITE_DOMAIN ||
    hostname.endsWith(`.${SITE_DOMAIN}`) ||
    // workers.dev รับเฉพาะ subdomain ของบัญชี Cloudflare ของเรา — ห้ามรับตามชื่อ Worker
    // (`tarot-web.*.workers.dev`) เพราะชื่อ Worker ใครก็ตั้งซ้ำได้บนบัญชีตัวเอง (A1-08 · ตรงกับ app-origin.ts)
    hostname === "tarot-web.bankjack10452.workers.dev" ||
    hostname.endsWith(".bankjack10452.workers.dev")
  );
}

/**
 * 📊 true เฉพาะ "โดเมนจริงที่เผยแพร่" เท่านั้น — ใช้กั้นเครื่องมือวัดผล (GA4 / Pixel)
 * ---------------------------------------------------------------------------
 * ต่างจาก `isOwnHostname()` ที่ตั้งใจให้กว้าง (allowlist กันปลอม host) — ตัวนี้ต้องแคบที่สุด
 *
 * บทเรียน (การวินิจฉัยแท็ก Google 2026-09-09): `tarot-web.bankjack10452.workers.dev`
 * เป็นสำเนาของเว็บที่ตอบ 200 และยิงแท็ก GA4 ตัวเดียวกันกับโดเมนจริง Google จึงขึ้น
 * "ตรวจพบโดเมนเพิ่มเติมสำหรับการกำหนดค่า" และเตือนว่ากระทบความคงทนของแท็กกับการวัด Conversion
 * (ยังไม่นับว่าทราฟฟิกตอนตรวจงานหลัง deploy ปนเข้ารายงานจริงทุกครั้ง)
 *
 * ⚠️ `www.` ไม่นับเป็นโดเมนวัดผล เพราะถูก 301 ไปโดเมนหลักตั้งแต่ที่ `next.config.ts` แล้ว
 *    ถ้าวันหนึ่ง www ยิงแท็กได้ แปลว่ากฎ redirect พัง — ให้ไปแก้ที่ redirect ไม่ใช่ที่นี่
 */

/**
 * 🔗 ตัวช่วยสร้าง Canonical และ Hreflang สำหรับทุกหน้า (SEO Single Source of Truth)
 * ---------------------------------------------------------------------------
 * Next.js จะ override อ็อบเจกต์ alternates ทั้งก้อนหากหน้าย่อยระบุ alternates: { canonical }
 * ทำให้แท็ก hreflang ใน root layout หลุดหายทั้งเว็บ (S-01)
 * ทุกหน้าจึงต้องใช้ buildAlternates(path) เพื่อคงทั้ง canonical และ hreflang เสมอ
 *
 * ⚠️ **กฎเหล็กของ hreflang: ห้ามประกาศฝาแฝดที่ไม่มีอยู่จริงเด็ดขาด**
 * -------------------------------------------------------------------------
 * Google กำหนดว่าปลายทางของ `hreflang` ต้องเป็น URL ที่ canonical ชี้หาตัวเอง
 * ของเดิมเคยประกาศ `en-US` ชี้ไป `?lang=en` ซึ่งเป็นหน้า SSG ชุดเดียวกับฉบับไทย
 * และ self-canonical กลับมาที่ URL สะอาด → **Google ทิ้งคำประกาศ hreflang ทั้งชุด**
 * ไม่ใช่แค่ตัวที่ผิด เท่ากับเว็บไม่มีตัวตนในผลค้นหาภาษาอังกฤษเลยสักหน้า
 *
 * ค่าเริ่มต้นของ `englishTwin` จึงเป็น `false` — หน้าไหนมีฝาแฝด `/en/...` จริง
 * ต้อง **เปิดเองอย่างจงใจ** ไม่ใช่ได้มาฟรีแล้วลืมปิดตอนไม่มี
 */
export interface AlternatesOptions {
  /** ภาษาของหน้าที่กำลังสร้าง metadata อยู่ — ตัดสินว่า canonical ชี้ไปที่ `/` หรือ `/en` */
  locale?: Locale;
  /** หน้านี้มีฝาแฝดภาษาอังกฤษที่ prerender ไว้จริงหรือไม่ (ค่าเริ่มต้น: ไม่มี) */
  englishTwin?: boolean;
}

/** เติม `/` นำหน้าและตัด `/` ท้ายทิ้ง — `"/"` และค่าว่างกลายเป็นสตริงว่าง */
function normalizeRoutePath(path: string): string {
  if (!path || path === "/") return "";
  const withSlash = path.startsWith("/") ? path : `/${path}`;
  return withSlash.replace(/\/+$/, "");
}

/** URL ของหน้าเดียวกันในแต่ละภาษา — ไทยอยู่ราก อังกฤษอยู่ใต้ `/en` */
export function localizedUrl(path: string, locale: Locale): string {
  const normalized = normalizeRoutePath(path);
  return locale === "en" ? `${SITE_ORIGIN}/en${normalized}` : `${SITE_ORIGIN}${normalized}`;
}

/**
 * 🚦 สวิตช์กลาง: ให้ Google เก็บหน้าอังกฤษ `/en/*` เข้าดัชนีหรือไม่
 * ---------------------------------------------------------------------------
 * ปิดไว้ (`false`) ตามคำสั่งเจ้าของ 2026-12-04 หลัง Google November 2026 Core Update (10–24 พ.ย.)
 * ทำให้ผลค้นหาทั้งเว็บร่วงราว 94% ตั้งแต่ 27 พ.ย. ทั้งที่หน้าไทยยังอยู่ในดัชนีครบ
 * หน้าอังกฤษ 227 หน้า (ครึ่งเว็บ) เป็นฉบับแปลของหน้าไทยที่พาคนจาก Google มาแค่ราว 1–2 คลิก/วัน
 * จึงถอดออกจากดัชนีเพื่อให้ Google ประเมินเว็บจากหน้าไทยที่มีคนใช้จริง
 *
 * ปิดแล้วได้อะไร (ทุกจุดอ่านค่านี้ที่เดียว):
 * - หน้า `/en/*` ประกาศ `noindex, follow` (`ROOT_ROBOTS.en` ใน `root-metadata.ts`) + canonical ของตัวเอง
 *   (noindex คู่ canonical ชี้หน้าอื่นคือผิด — INC-0113b)
 * - ไม่มี hreflang ไทย ⇄ อังกฤษ (ชี้หา URL ที่ noindex = สัญญาณขัดกัน)
 * - sitemap มีแต่ URL ไทย
 * - หน้าอังกฤษยังเปิดได้ปกติ ลิงก์สลับภาษายังใช้ได้ · robots.txt **ห้าม** Disallow `/en` (Google ต้องคลานเห็น noindex)
 *
 * เปิดกลับ = เปลี่ยนเป็น `true` ที่เดียว แล้วส่ง sitemap ใหม่
 */
export const ENGLISH_INDEXABLE = false;

export function buildAlternates(path: string = "/", options: AlternatesOptions = {}) {
  const { locale = "th" } = options;
  const englishTwin = ENGLISH_INDEXABLE && (options.englishTwin ?? false);

  const thaiUrl = localizedUrl(path, "th");
  const englishUrl = localizedUrl(path, "en");
  const canonical = locale === "en" ? englishUrl : thaiUrl;

  // หน้าที่ไม่มีฝาแฝดอังกฤษ ประกาศแค่ภาษาเดียว — ไม่ต้องมี hreflang ให้ Google สับสน
  if (!englishTwin) {
    return { canonical };
  }

  return {
    canonical,
    languages: {
      "th-TH": thaiUrl,
      "en-US": englishUrl,
      "x-default": thaiUrl,
    },
  };
}

/**
 * alternates ของหน้า noindex (A6-01) — ตัด canonical/hreflang ที่สืบทอดมาจาก layout ราก
 *
 * ไม่ตั้งเลย metadata ของรากจะใส่ canonical ของ "หน้าแรก" ให้ ➔ noindex + canonical ชี้หน้าอื่น
 * = สัญญาณขัดกันที่ Google เตือนไม่ให้ผสม (เสี่ยงลาก noindex ไปถึงหน้าแรกผ่านคลัสเตอร์ canonical)
 * ด่าน test-meta-length ตรวจจาก HTML จริงทุกหน้า
 */
export function noindexAlternates(): Record<string, never> {
  return {};
}
