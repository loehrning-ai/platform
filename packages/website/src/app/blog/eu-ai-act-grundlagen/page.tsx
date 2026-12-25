import type { Metadata } from "next";
import { ArticleBody, ArticleFoot, ArticleHead } from "@/features/blog/components/article";
import type { TocItem } from "@/features/blog/components/article-toc";
import { DatesPaper } from "@/features/blog/components/papers";
import { postBySlug } from "@/features/blog/components/posts";
import { JsonLd, ORG_ID, PERSON_ID, SITE_URL } from "@/lib/seo/json-ld";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import {
  buildLocaleAlternates,
  localizeHref,
  type Locale,
} from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { Einstieg } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/einstieg";
import { Grundlagen } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/grundlagen";
import { Risikoklassen } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/risikoklassen";
import { Zeitplan } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/zeitplan";
import { Stand2026 } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/stand-2026";
import { DeineRechte } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/deine-rechte";
import { Praxis } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/praxis";
import { Quellen } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/quellen";
import { EinstiegEn } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/en/einstieg";
import { GrundlagenEn } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/en/grundlagen";
import { RisikoklassenEn } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/en/risikoklassen";
import { ZeitplanEn } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/en/zeitplan";
import { Stand2026En } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/en/stand-2026";
import { DeineRechteEn } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/en/deine-rechte";
import { PraxisEn } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/en/praxis";
import { QuellenEn } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/en/quellen";

// Dates come from the canonical manifest so they never drift.
const POST = postBySlug("eu-ai-act-grundlagen");
const DATE_PUBLISHED = POST.datePublished;
const DATE_MODIFIED = POST.dateModified;
const PATH = "/blog/eu-ai-act-grundlagen";

const POST_COPY = {
  de: {
    title: "Der EU AI Act: was er bedeutet, wenn du keine Juristin bist",
    description:
      "Was der EU AI Act regelt, was schon gilt und was ab Dezember 2027 dazukommt. Mit den Änderungen durch den AI Omnibus, deinen Rechten und Primärquellen.",
    openGraphDescription:
      "Risikoklassen, Zeitplan, AI Omnibus und deine Rechte nach Art. 50, 85 und 86. Erklärung ohne Fachjargon, Stand 25. Dezember 2026.",
    breadcrumbHome: "Start",
    breadcrumbTitle: "EU AI Act Grundlagen",
    lead: "Der EU AI Act gilt in Stufen: Teile seit Februar 2025, weitere seit dem 2. August 2026, die Hochrisiko-Regeln ab Dezember 2027. Hier steht ohne Fachjargon, was gilt und welche Rechte du hast, mit Primärquellen.",
    toc: [
      { id: "grundlagen", label: "Was das Gesetz regelt" },
      { id: "risikoklassen", label: "Vier Risikoklassen" },
      { id: "zeitplan", label: "Zeitplan" },
      { id: "stand", label: "AI Omnibus" },
      { id: "rechte", label: "Deine Rechte" },
      { id: "praxis", label: "Was du tun kannst" },
      { id: "quellen", label: "Quellen" },
    ] satisfies readonly TocItem[],
    courses: {
      label: "kostenloser Kurs",
      links: [
        { href: "/eu-ai-act-kurs", label: "EU AI Act Kurs" },
        { href: "/ki-fuehrerschein", label: "KI-Führerschein" },
      ],
    },
    keywords: [
      "EU AI Act",
      "AI Omnibus",
      "Artikel 50",
      "Artikel 86",
      "KI-Kompetenz",
      "Hochrisiko-KI",
    ],
  },
  en: {
    title: "The EU AI Act: what it means if you are not a lawyer",
    description:
      "What the EU AI Act regulates, what already applies, and what follows from December 2027. Includes the changes made by the AI Omnibus, individual rights, and primary sources.",
    openGraphDescription:
      "Risk classes, the application timeline, the AI Omnibus, and rights under Articles 50, 85, and 86. Current to 25 December 2026.",
    breadcrumbHome: "Home",
    breadcrumbTitle: "EU AI Act foundations",
    lead: "The EU AI Act applies in stages: some provisions since February 2025, more since 2 August 2026, the high-risk rules from December 2027. This article explains what applies and which rights you have, with primary sources.",
    toc: [
      { id: "grundlagen", label: "What the law regulates" },
      { id: "risikoklassen", label: "Four risk classes" },
      { id: "zeitplan", label: "Timeline" },
      { id: "stand", label: "AI Omnibus" },
      { id: "rechte", label: "Your rights" },
      { id: "praxis", label: "What you can do" },
      { id: "quellen", label: "Sources" },
    ] satisfies readonly TocItem[],
    courses: {
      label: "free course",
      links: [
        { href: "/eu-ai-act-kurs", label: "EU AI Act course" },
        { href: "/ki-fuehrerschein", label: "Everyday AI literacy" },
      ],
    },
    keywords: [
      "EU AI Act",
      "AI Omnibus",
      "Article 50",
      "Article 86",
      "AI literacy",
      "high-risk AI",
    ],
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = POST_COPY[locale];
  const localizedPath = localizeHref(PATH, locale);

  return {
    title: copy.title,
    description: copy.description,
    robots: { index: true, follow: true },
    alternates: {
      ...buildLocaleAlternates(PATH, contentLocalesForPath(PATH)),
      canonical: localizedPath,
    },
    openGraph: {
      title: copy.title,
      description: copy.openGraphDescription,
      url: `${SITE_URL}${localizedPath}`,
      locale: locale === "de" ? "de_DE" : "en_GB",
      alternateLocale: [locale === "de" ? "en_GB" : "de_DE"],
      type: "article",
      publishedTime: DATE_PUBLISHED,
      modifiedTime: DATE_MODIFIED,
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.openGraphDescription,
    },
  };
}

function postGraph(locale: Locale) {
  const copy = POST_COPY[locale];
  const localizedPath = localizeHref(PATH, locale);
  const localizedBlogPath = localizeHref("/blog", locale);
  return {
    "@context": "https://schema.org" as const,
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: copy.breadcrumbHome,
            item: `${SITE_URL}${localizeHref("/", locale)}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: `${SITE_URL}${localizedBlogPath}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: copy.breadcrumbTitle,
            item: `${SITE_URL}${localizedPath}`,
          },
        ],
      },
      {
        "@type": "BlogPosting",
        headline: copy.title,
        description: copy.description,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${SITE_URL}${localizedPath}`,
        },
        url: `${SITE_URL}${localizedPath}`,
        author: { "@id": PERSON_ID },
        publisher: { "@id": ORG_ID },
        datePublished: DATE_PUBLISHED,
        dateModified: DATE_MODIFIED,
        inLanguage: locale === "de" ? "de-DE" : "en-GB",
        keywords: copy.keywords,
        articleSection: "EU AI Act",
        wordCount: 2900,
      },
    ],
  };
}

export default async function EuAiActGrundlagenPage() {
  const locale = await getRequestLocale();
  const copy = POST_COPY[locale];
  return (
    <>
      <JsonLd data={postGraph(locale)} id="eu-ai-act-grundlagen-jsonld" />
      <article className="art">
        <ArticleHead
          post={POST}
          locale={locale}
          title={copy.title}
          lead={copy.lead}
          paper={<DatesPaper locale={locale} />}
        />
        <ArticleBody toc={copy.toc} locale={locale}>
          {locale === "de" ? (
            <>
              <Einstieg />
              <Grundlagen />
              <Risikoklassen />
              <Zeitplan />
              <Stand2026 />
              <DeineRechte />
              <Praxis />
              <Quellen />
            </>
          ) : (
            <>
              <EinstiegEn />
              <GrundlagenEn />
              <RisikoklassenEn />
              <ZeitplanEn />
              <Stand2026En />
              <DeineRechteEn />
              <PraxisEn />
              <QuellenEn />
            </>
          )}
        </ArticleBody>
        <ArticleFoot
          post={POST}
          locale={locale}
          title={copy.title}
          courses={copy.courses}
        />
      </article>
    </>
  );
}
