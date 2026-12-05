import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getArticleSummaries } from "@/data/articles";
import type { BlogCardItem } from "@/components/blog/BlogIndexClient";
import { buildAlternates, localizedUrl, SITE_ORIGIN } from "@/lib/config/site";
import { buildPageOgImage } from "@/lib/media/og-image";
import type { Locale } from "@/lib/i18n/types";
import { buildBreadcrumbJsonLd, homeCrumb } from "../seo";
import { jsonLdScript } from "@/lib/seo/json-ld";
import { Ui2NextSteps } from "@/components/ui2/Ui2NextSteps";

const PATH = "/blog";

const COPY = {
  th: {
    title: "คัมภีร์บทความและคู่มือดูดวงไพ่ยิปซี ทาโรต์ 1909",
    description:
      "รวมบทความดูดวงไพ่ยิปซี ความรัก การงาน การเงิน ผังพยากรณ์ 26 แบบ และความหมายไพ่ 78 ใบ โดยทีมงาน SeerTarot",
    keywords: [
      "ดูดวงไพ่ยิปซี",
      "บทความไพ่ทาโรต์",
      "ดูดวงความรัก",
      "ความหมายไพ่ยิปซี 78 ใบ",
      "ผังเซลติกครอส",
      "วิธีดูดวงด้วยตัวเอง",
    ],
    blogName: "คัมภีร์บทความ & คู่มือดูดวงไพ่ยิปซี ทาโรต์ 1909 | SeerTarot Blog",
    blogDescription: "รวมบทความดูดวงไพ่ยิปซี ความรัก การงาน การเงิน ผังพยากรณ์ 26 แบบ และความหมายไพ่ 78 ใบ",
    crumb: "คัมภีร์บทความ",
  },
  en: {
    title: "Tarot Wisdom Codex: Guides, Meanings & Spreads",
    description:
      "Comprehensive tarot guides, 78 card meanings, love and career advice, and 26 classical spreads from the 1909 Rider-Waite-Smith tradition.",
    keywords: [
      "tarot articles",
      "tarot guide",
      "how to read tarot",
      "tarot card meanings",
      "celtic cross spread",
      "love tarot reading",
    ],
    blogName: "Tarot Wisdom Codex & Editorial Guides | SeerTarot Blog",
    blogDescription:
      "In-depth tarot guides, archetypal card interpretations, love and career advice, and 26 classical spreads.",
    crumb: "Wisdom Codex",
  },
} as const;

export function buildBlogIndexMetadata(locale: Locale): Metadata {
  const copy = COPY[locale];
  const isEnglish = locale === "en";
  const ogTitle = isEnglish
    ? "Tarot Wisdom Codex & Editorial Guides"
    : "คัมภีร์บทความและคู่มือดูดวงไพ่ยิปซี 1909";
  const ogDesc = isEnglish
    ? "Explore depth psychology, archetypal symbolism, and master guides for love, career, and 26 spreads."
    : "รวมบทความเจาะลึกศาสตร์ไพ่ทาโรต์ ความรัก การงาน และจิตวิทยาพยากรณ์";

  const ogImages = buildPageOgImage({
    title: ogTitle,
    eyebrow: isEnglish ? "TAROT CODEX & GUIDES" : "สารานุกรมและบทความ",
    cardImage: "major-09.jpg",
    alt: copy.title,
  });

  return {
    title: copy.title,
    description: copy.description,
    keywords: [...copy.keywords],
    alternates: buildAlternates(PATH, { locale, englishTwin: true }),
    openGraph: {
      title: ogTitle,
      description: ogDesc,
      url: localizedUrl(PATH, locale),
      siteName: "SeerTarot",
      type: "website",
      locale: isEnglish ? "en_US" : "th_TH",
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDesc,
      images: [ogImages[0].url],
    },
  };
}

/**
 * ⚠️ `list` ถูกส่งเข้ามาจากข้างนอก ไม่ได้เรนเดอร์เองในไฟล์นี้
 * (เหตุผลเดียวกับ `explorer` ใน cards-index.tsx — island ของ Astro วางซ้อนใน React ไม่ได้)
 *
 * ตัวเรียกต้องส่งรายการที่สร้างจาก `blogCardItems()` เสมอ เพื่อให้ทั้งสองเครื่องมือ
 * ตัดฟิลด์ออกชุดเดียวกัน (ISSUE-043: เนื้อบทความห้ามรั่วเข้าฝั่งไคลเอนต์)
 */
export function BlogIndexBody({ locale, list }: { locale: Locale; list: ReactNode }) {
  const articles = getArticleSummaries();
  const copy = COPY[locale];
  const isEnglish = locale === "en";

  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: copy.blogName,
    description: copy.blogDescription,
    url: localizedUrl(PATH, locale),
    inLanguage: locale,
    publisher: {
      "@type": "Organization",
      name: "SeerTarot",
      url: SITE_ORIGIN,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_ORIGIN}/icons/icon-512x512.png`,
      },
    },
    blogPost: articles.map((article) => ({
      "@type": "BlogPosting",
      headline: isEnglish && article.titleEn ? article.titleEn : article.title,
      description: isEnglish && article.descriptionEn ? article.descriptionEn : article.description,
      url: localizedUrl(`/blog/${article.slug}`, locale),
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      author: {
        "@type": "Organization",
        name: isEnglish ? "SeerTarot Team" : "ทีมงาน SeerTarot",
        url: localizedUrl("/about", "th"),
      },
    })),
  };

  const breadcrumbsJsonLd = buildBreadcrumbJsonLd(locale, [
    homeCrumb(locale),
    { name: copy.crumb, path: PATH },
  ]);

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen text-ink px-4 sm:px-6 font-sans relative overflow-x-clip selection:bg-gold/20 selection:text-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(blogJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbsJsonLd) }} />

      {/* กว้างพอสำหรับรายชื่อหมวดซ้าย + หน้าต่าง (ชุดเดียวกับ /spreads) */}
      <div className="max-w-[1360px] mx-auto pb-16 relative z-10">{list}</div>
      {/* ไปต่อจากตรงนี้ — กล่องหลายขนาดแบบหน้าแรก (เจ้าของ 2026-10-17) */}
      <Ui2NextSteps isEn={isEnglish} keys={["spreads", "daily", "journal", "cards"]} />
    </main>
  );
}

/**
 * ฟิลด์ที่การ์ดบทความใช้จริง — ตัดเนื้อบทความทิ้งตั้งแต่ต้นทาง (ISSUE-043)
 *
 * ⚠️ รายการนี้ถูกส่งเป็น prop ของ island จึงถูกฝังลง HTML ทั้งก้อน (A8-01)
 *    ส่งเฉพาะภาษาของหน้านั้น — อีกภาษาหนึ่งผู้ใช้ไม่เห็นบนการ์ดอยู่แล้ว
 *    (วัดจริง: ส่งครบสองภาษา HTML /blog โต +7.4 KB gzip · ตัดแล้วเหลือราวครึ่ง)
 */
export function blogCardItems(locale: Locale): BlogCardItem[] {
  const isEnglish = locale === "en";
  return getArticleSummaries().map((a) => ({
    slug: a.slug,
    category: a.category,
    categoryTh: isEnglish ? "" : a.categoryTh,
    categoryEn: isEnglish ? a.categoryEn : undefined,
    title: isEnglish ? a.titleEn || a.title : a.title,
    titleEn: undefined,
    description: isEnglish ? a.descriptionEn || a.description : a.description,
    descriptionEn: undefined,
    readTime: a.readTime,
    // คีย์เวิร์ดมีแต่ภาษาไทย และหน้าอังกฤษซ่อนป้ายนี้อยู่แล้ว
    keywords: isEnglish ? [] : a.keywords,
  }));
}
