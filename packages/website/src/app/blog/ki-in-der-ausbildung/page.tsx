import type { Metadata } from "next";
import { ArticleBody, ArticleFoot } from "@/features/blog/components/article";
import type { TocItem } from "@/features/blog/components/article-toc";
import { postBySlug } from "@/features/blog/components/posts";
import { JsonLd, ORG_ID, PERSON_ID, SITE_URL } from "@/lib/seo/json-ld";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import {
  buildLocaleAlternates,
  localizeHref,
  type Locale,
} from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import {
  formatSheetDate,
  type QuestionSheet,
} from "@/lib/vorlagen/question-sheet";
import { downloadPathFor, loadQuestionSheet } from "@/lib/vorlagen/registry";
import {
  POST_COPY,
  POST_PATH,
  POST_SLUG,
  SECTION_IDS,
  SHEET_SLUG,
} from "@/features/blog/articles/ki-in-der-ausbildung/post-copy";
import { richToText, type RichContext } from "@/features/blog/articles/ki-in-der-ausbildung/sections/rich";
import { Hero } from "@/features/blog/articles/ki-in-der-ausbildung/sections/hero";
import { Fakten } from "@/features/blog/articles/ki-in-der-ausbildung/sections/fakten";
import { WarumJetzt } from "@/features/blog/articles/ki-in-der-ausbildung/sections/warum-jetzt";
import { Rechte } from "@/features/blog/articles/ki-in-der-ausbildung/sections/rechte";
import { Fragen } from "@/features/blog/articles/ki-in-der-ausbildung/sections/fragen";
import { Berichtsheft } from "@/features/blog/articles/ki-in-der-ausbildung/sections/berichtsheft";
import { Grenzen } from "@/features/blog/articles/ki-in-der-ausbildung/sections/grenzen";
import { Weiterlernen } from "@/features/blog/articles/ki-in-der-ausbildung/sections/weiterlernen";
import { Quellen } from "@/features/blog/articles/ki-in-der-ausbildung/sections/quellen";

// Dates come from the canonical manifest so they never drift.
const POST = postBySlug(POST_SLUG);
const DATE_PUBLISHED = POST.datePublished;
const DATE_MODIFIED = POST.dateModified;

/** The article has its own date; the question list prints its last review itself. */
function richContext(locale: Locale): RichContext {
  return { locale, stand: formatSheetDate(DATE_MODIFIED, locale) };
}

function countWords(text: string): number {
  return text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

/** Words of the article copy plus the rendered sheet, for BlogPosting.wordCount. */
function wordCount(locale: Locale, sheet: QuestionSheet): number {
  const context = richContext(locale);
  const copy = POST_COPY[locale];
  const prose = [
    copy.title,
    copy.lede,
    ...copy.facts.map((fact) => fact.value),
    ...copy.warumJetzt.paragraphs,
    ...copy.warumJetzt.stations.map((station) => station.what),
    copy.rechte.intro,
    ...copy.rechte.can.flatMap((item) => [item.text, item.ref ?? ""]),
    ...copy.rechte.cannot.flatMap((item) => [item.text, item.ref ?? ""]),
    ...copy.rechte.rows.flat(),
    copy.rechte.note,
    copy.fragen.intro,
    copy.fragen.exercise,
    ...copy.berichtsheft,
    ...copy.grenzen,
    ...copy.weiterlernen.courses.map((course) => course.description),
    ...copy.weiterlernen.external.flatMap((row) => [row.title, row.description]),
    ...copy.quellen.rows.flatMap((row) => [row.title, row.covers]),
  ].map((source) => richToText(source, context));
  const sheetText = [
    sheet.meta.title,
    ...sheet.intro,
    sheet.status,
    ...sheet.usage.steps,
    ...sheet.usage.after,
    ...sheet.groups.flatMap((group) => [
      group.title,
      ...group.questions.flatMap((question) => [
        question.text,
        question.legalBasis,
        question.answer,
        question.note ?? "",
        question.open ?? "",
      ]),
    ]),
    ...sheet.limits,
  ];
  return countWords([...prose, ...sheetText].join(" "));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = POST_COPY[locale];
  const localizedPath = localizeHref(POST_PATH, locale);

  return {
    title: copy.title,
    description: copy.description,
    robots: { index: true, follow: true },
    alternates: {
      ...buildLocaleAlternates(POST_PATH, contentLocalesForPath(POST_PATH)),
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

function postGraph(locale: Locale, sheet: QuestionSheet) {
  const copy = POST_COPY[locale];
  const localizedPath = localizeHref(POST_PATH, locale);
  const audience = copy.facts[0]?.value ?? "";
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
            item: `${SITE_URL}${localizeHref("/blog", locale)}`,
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
        articleSection: copy.articleSection,
        wordCount: wordCount(locale, sheet),
        audience: { "@type": "Audience", audienceType: audience },
        hasPart: {
          "@type": "DigitalDocument",
          name: sheet.meta.title,
          encodingFormat: "text/markdown",
          url: `${SITE_URL}${downloadPathFor(SHEET_SLUG, locale)}`,
          license: "https://creativecommons.org/licenses/by/4.0/",
          dateModified: sheet.meta.lastReviewed,
        },
      },
    ],
  };
}

/** The sections, with the groups of the question list below "Die Fragen". */
function tocItems(locale: Locale, sheet: QuestionSheet): readonly TocItem[] {
  return SECTION_IDS.filter((id) => id !== "hero").map((id) => ({
    id,
    label: POST_COPY[locale].toc[id],
    children:
      id === "fragen"
        ? sheet.groups.map((group) => ({
            id: `fragenliste-gruppe-${group.letter.toLowerCase()}`,
            label: `${group.letter}. ${group.title}`,
          }))
        : undefined,
  }));
}

export default async function KiInDerAusbildungPage() {
  const locale = await getRequestLocale();
  const sheet = await loadQuestionSheet(SHEET_SLUG, locale);
  const props = { locale, sheet, context: richContext(locale) };

  return (
    <>
      <JsonLd data={postGraph(locale, sheet)} id="ki-in-der-ausbildung-jsonld" />
      <article className="art">
        <Hero {...props} />
        <ArticleBody toc={tocItems(locale, sheet)} locale={locale}>
          <Fakten {...props} />
          <WarumJetzt {...props} />
          <Rechte {...props} />
          <Fragen {...props} />
          <Berichtsheft {...props} />
          <Grenzen {...props} />
          <Weiterlernen {...props} />
          <Quellen {...props} />
        </ArticleBody>
        <ArticleFoot
          post={POST}
          locale={locale}
          title={POST_COPY[locale].title}
        />
      </article>
    </>
  );
}
