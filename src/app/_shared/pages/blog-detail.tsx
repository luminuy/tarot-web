import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  getAllArticles,
  getArticleBySlug,
  ARTICLE_SLUG_ALIASES,
  getArticleTitle,
  getArticleDescription,
} from "@/data/articles";
import { getArticleAuthor } from "@/data/article-helpers";
import { buildAlternates, localizedUrl, OG_IMAGE_URL, SITE_ORIGIN } from "@/lib/config/site";
import { buildPageOgImage } from "@/lib/media/og-image";
import { getArticleCardArt } from "@/data/article-art";
import type { Locale } from "@/lib/i18n/types";
import { buildBreadcrumbJsonLd, homeCrumb } from "../seo";
import { jsonLdScript } from "@/lib/seo/json-ld";
import { articleModifiedAt } from "@/lib/seo/lastmod";
import { Ui2NextSteps } from "@/components/ui2/Ui2NextSteps";

export function blogDetailStaticParams(locale: Locale) {
  const articles = getAllArticles();
  if (locale === "en") {
    // English static params only includes articles that have contentEn
    return articles
      .filter((article) => Boolean(article.contentEn))
      .map((article) => ({ slug: article.slug }));
  }
  const aliasSlugs = Object.keys(ARTICLE_SLUG_ALIASES);
  return [
    ...articles.map((article) => ({ slug: article.slug })),
    ...aliasSlugs.map((slug) => ({ slug })),
  ];
}

/**
 * ⚙️ แกนกลางแบบซิงโครนัส — ใช้ได้ทั้งสองเครื่องมือเรนเดอร์
 * (Next ส่ง `params` มาเป็น Promise · Astro รู้ค่าตั้งแต่ `getStaticPaths` แล้ว)
 * ⚠️ ห้ามก็อปตรรกะ SEO นี้ไปไว้ในไฟล์ `.astro` เด็ดขาด — ต้องมีที่เดียว
 */
export function blogDetailMetadata(slug: string, locale: Locale): Metadata {
  const article = getArticleBySlug(slug);

  if (!article) {
    return {
      title: locale === "en" ? "Article Not Found" : "ไม่พบบทความ",
    };
  }

  const isEnglish = locale === "en";
  const path = `/blog/${article.slug}`;
  const title = isEnglish && article.seoTitleEn ? article.seoTitleEn : article.seoTitle;
  const description = isEnglish && article.descriptionEn ? article.descriptionEn : article.description;
  const articleTitle = getArticleTitle(article, locale);
  const articleDesc = getArticleDescription(article, locale);
  const englishTwin = Boolean(article.contentEn);

  const ogImages = buildPageOgImage({
    title: articleTitle,
    eyebrow: isEnglish ? "TAROT WISDOM & GUIDE" : "บทความไพ่ทาโรต์",
    cardImage: getArticleCardArt(article).image, // ไพ่ประจำบทความ (ชุดเดียวกับหน้า /blog) ไม่ใช่ไพ่ประจำหมวด 5 ใบ (B3-11)
    alt: articleTitle,
  });

  return {
    title,
    description,
    keywords: article.keywords,
    alternates: buildAlternates(path, { locale, englishTwin }),
    openGraph: {
      title: articleTitle,
      description: articleDesc,
      url: localizedUrl(path, locale),
      siteName: "SeerTarot",
      type: "article",
      locale: isEnglish ? "en_US" : "th_TH",
      publishedTime: article.publishedAt,
      modifiedTime: articleModifiedAt(article),
      authors: [getArticleAuthor(article, locale)],
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: articleTitle,
      description: articleDesc,
      images: [ogImages[0].url],
    },
  };
}

/**
 * ⚙️ เนื้อหาบทความแบบซิงโครนัส — รับบทความที่หาเจอแล้วเข้ามาตรง ๆ
 *
 * Astro เรียกตัวนี้ (React ฝั่ง SSR เรนเดอร์คอมโพเนนต์แบบ async ไม่ได้)
 * ส่วน `reader` คือ island ที่ส่งเข้ามาจากข้างนอก — เนื้อบทความทั้งก้อนอยู่ในนั้น
 */
export function BlogDetailContent({
  article,
  locale,
  reader,
}: {
  article: NonNullable<ReturnType<typeof getArticleBySlug>>;
  locale: Locale;
  reader: ReactNode;
}) {
  const isEnglish = locale === "en";
  const articleUrl = localizedUrl(`/blog/${article.slug}`, locale);
  const articleHeadline = isEnglish && article.titleEn ? article.titleEn : article.title;
  const articleDesc = isEnglish && article.descriptionEn ? article.descriptionEn : article.description;
  const effectiveFaqs = isEnglish && article.faqsEn && article.faqsEn.length > 0 ? article.faqsEn : article.faqs;

  /* ภาพของ Article ต้องเป็นภาพ "เฉพาะบทความนั้น" ตัวเดียวกับ `og:image`
     เดิมชี้ `OG_IMAGE_URL` (og/default.png) เหมือนกันหมดทั้ง 52 บทความ
     ทำให้ Google Discover / article rich result ได้ภาพโหลเดียวซ้ำกันทุกใบ
     ขณะที่ `og:image` เป็นภาพเฉพาะเรื่องอยู่แล้ว → สองช่องทางขัดกันเอง */
  const articleImage =
    buildPageOgImage({
      title: articleHeadline,
      eyebrow: isEnglish ? "TAROT WISDOM & GUIDE" : "บทความไพ่ทาโรต์",
      cardImage: getArticleCardArt(article).image, // ไพ่ประจำบทความ (ชุดเดียวกับหน้า /blog) ไม่ใช่ไพ่ประจำหมวด 5 ใบ (B3-11)
      alt: articleHeadline,
    })[0]?.url ?? OG_IMAGE_URL;

  const jsonLdArticle = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: articleHeadline,
    description: articleDesc,
    image: [articleImage],
    datePublished: article.publishedAt,
    // แหล่งเดียวกับ sitemap lastmod และวันที่ที่มองเห็นบนหน้า (B3-04)
    dateModified: articleModifiedAt(article),
    inLanguage: locale,
    /* ผู้เขียนคือ "ทีมงาน SeerTarot" (Organization) ชี้หน้า /about ที่บอกว่าใครดูแลเว็บและคำทำนายมาจากไหน
       เดิมเป็น `Person` ชื่อ "แม่หมอแห่งวิหาร SeerTarot" ชี้หน้าแรก — เป็นชื่อสมมติ ไม่ใช่คนจริง
       = สัญญาณความน่าเชื่อถือติดลบตามแนว Core Update (คำสั่งเจ้าของ 2026-12-04 · ไบไลน์บนหน้าใช้ชื่อเดียวกัน)
       `/about` ยังไม่มีฉบับอังกฤษ — ชี้ฉบับไทยเสมอ (เหมือน question-page) */
    author: {
      "@type": "Organization",
      name: getArticleAuthor(article, locale),
      url: localizedUrl("/about", "th"),
    },
    publisher: {
      "@type": "Organization",
      name: "SeerTarot",
      url: SITE_ORIGIN,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_ORIGIN}/icons/icon-512x512.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
  };

  const jsonLdBreadcrumbs = buildBreadcrumbJsonLd(locale, [
    homeCrumb(locale),
    { name: isEnglish ? "Wisdom Codex" : "คัมภีร์บทความ", path: "/blog" },
    { name: articleHeadline, path: `/blog/${article.slug}` },
  ]);

  const jsonLdFaq =
    effectiveFaqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: effectiveFaqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen text-ink p-4 sm:p-8 font-sans selection:bg-gold/20 selection:text-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLdArticle) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLdBreadcrumbs) }} />
      {jsonLdFaq && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLdFaq) }} />
      )}

      <div className="max-w-6xl mx-auto space-y-8 pb-20">{reader}</div>
      {/* ไปต่อจากตรงนี้ — กล่องหลายขนาดแบบหน้าแรก (เจ้าของ 2026-10-17) */}
      <Ui2NextSteps isEn={isEnglish} keys={["spreads", "natal", "journal", "cards"]} />
    </main>
  );
}
