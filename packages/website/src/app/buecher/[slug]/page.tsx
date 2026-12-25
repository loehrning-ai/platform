export const runtime = "nodejs";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { books, getBookById } from "@/features/books/lib/books";
import {
  getBookChapterListResolved,
  loadBookManifest,
  resolveLanding,
} from "@/features/books/lib/book-reader-content";
import { BookLanding, LandingRow } from "@/features/books/reader/book-landing";
import { loadBookFigures } from "@/features/books/lib/book-figures";
import { getRuntimeFeatures } from "@/lib/runtime-features";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import { buildLocaleAlternates, localizeHref } from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { JsonLd, ORG_ID, PERSON_ID, SITE_URL } from "@/lib/seo/json-ld";
import { defaultSocialImage } from "@/lib/seo/page-metadata";
import { SITE_LINK } from "@/components/site/classes";
import { BOOK_PAGE_COPY, getBookDisplay } from "@/features/books/lib/book-copy";

interface Params {
  readonly params: Promise<{ readonly slug: string }>;
}

export function generateStaticParams() {
  return books.map((book) => ({ slug: book.id }));
}

// The catalog is a fixed, curated list. Held and unknown slugs must not become
// dynamic public pages.
export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  const book = getBookById(slug);
  if (!book) {
    return {
      title: locale === "de" ? "Buch nicht gefunden" : "Book not found",
      robots: { index: false, follow: false },
    };
  }

  let manifest;
  try {
    manifest = await loadBookManifest(slug, locale);
  } catch {
    return {
      title: locale === "de" ? "Buch nicht gefunden" : "Book not found",
      robots: { index: false, follow: false },
    };
  }

  const copy = BOOK_PAGE_COPY[locale];
  const display = getBookDisplay(book, locale);
  const localizedPath = localizeHref(book.readerHref, locale);
  const alternates = buildLocaleAlternates(
    book.readerHref,
    contentLocalesForPath(book.readerHref),
  );
  const title = `${manifest.title} · ${copy.metadata.detailTitleSuffix}`;
  const description = copy.metadata.detailDescription(display);

  return {
    title,
    description,
    robots: { index: true, follow: true },
    alternates: { ...alternates, canonical: localizedPath },
    openGraph: {
      title: manifest.title,
      description,
      url: `${SITE_URL}${localizedPath}`,
      locale: locale === "de" ? "de_DE" : "en_GB",
      alternateLocale: [locale === "de" ? "en_GB" : "de_DE"],
      type: "book",
      images: [defaultSocialImage(locale)],
    },
    twitter: {
      card: "summary_large_image",
      title: display.title,
      description,
      images: [defaultSocialImage(locale)],
    },
  };
}

export default async function BookOverviewPage({ params }: Params) {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  const book = getBookById(slug);
  if (!book) notFound();

  const [manifest, chapters] = await Promise.all([
    loadBookManifest(slug, locale),
    getBookChapterListResolved(slug, locale),
  ]).catch(() => notFound());

  const { account: accountEnabled } = getRuntimeFeatures();
  const copy = BOOK_PAGE_COPY[locale];
  const display = {
    ...getBookDisplay(book, locale),
    title: manifest.title,
    adaptationNote: manifest.adaptationNote ?? "",
  };
  const catalogHref = localizeHref("/buecher", locale);
  const detailHref = localizeHref(book.readerHref, locale);
  const relatedHref = localizeHref(book.relatedResourceHref, locale);
  const pdfLoginHref = book.pdfPath
    ? `${localizeHref("/login", locale)}?next=${encodeURIComponent(book.pdfPath)}`
    : null;
  const languageTag = locale === "de" ? "de-DE" : "en-GB";
  const graph = {
    "@context": "https://schema.org" as const,
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${SITE_URL}${detailHref}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: copy.schema.home,
            item: `${SITE_URL}${localizeHref("/", locale)}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: copy.schema.books,
            item: `${SITE_URL}${catalogHref}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: display.title,
            item: `${SITE_URL}${detailHref}`,
          },
        ],
      },
      {
        "@type": "Book",
        "@id": `${SITE_URL}${detailHref}#book`,
        name: manifest.title,
        alternateName:
          locale === "de" ? book.subtitle : [book.title, display.subtitle],
        description: display.description,
        author: { "@id": PERSON_ID },
        publisher: { "@id": ORG_ID },
        bookFormat: "https://schema.org/EBook",
        inLanguage: languageTag,
        isAccessibleForFree: true,
        numberOfPages: book.pageCount,
        url: `${SITE_URL}${detailHref}`,
        mainEntityOfPage: `${SITE_URL}${detailHref}`,
        breadcrumb: { "@id": `${SITE_URL}${detailHref}#breadcrumb` },
        hasPart: chapters.map((chapter, index) => ({
          "@type": "Chapter",
          position: index + 1,
          name: chapter.title,
          inLanguage: languageTag,
          url: `${SITE_URL}${localizeHref(`/buecher/${book.id}/${chapter.slug}`, locale)}`,
        })),
      },
    ],
  };

  const landing = await resolveLanding(slug, manifest, locale);
  const headlineId = /^([a-z0-9][a-z0-9_-]*)\./i.exec(landing.headlineRef)?.[1]?.toLowerCase();
  const headline = headlineId ? (await loadBookFigures(slug)).lookup(headlineId) : undefined;

  return (
    <>
      <JsonLd data={graph} id="book-detail-jsonld" />
      <BookLanding
        book={book}
        display={display}
        chapters={chapters}
        landing={landing}
        headline={headline}
        locale={locale}
        pdfHref={pdfLoginHref && accountEnabled ? pdfLoginHref : null}
      >
        {display.adaptationNote ? (
          <LandingRow title={copy.detail.adaptationLabel}>
            <p>{display.adaptationNote}</p>
          </LandingRow>
        ) : null}
        <LandingRow title={copy.detail.companionPrefix}>
          <p className="flex flex-wrap gap-x-8">
            <Link href={relatedHref} className={SITE_LINK}>
              {display.relatedResourceLabel}
            </Link>
            <Link href={catalogHref} className={SITE_LINK}>
              {copy.detail.backToCatalog}
            </Link>
          </p>
        </LandingRow>
      </BookLanding>
    </>
  );
}
