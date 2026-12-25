import type { Metadata } from "next";
import { cache } from "react";
import { BuecherContent, type BookEntry } from "./buecher-content";
import type { BookFinding } from "./finding-chart";
import { BOOK_PAGE_COPY, getBookDisplay } from "@/features/books/lib/book-copy";
import { JsonLd, ORG_ID, PERSON_ID, SITE_URL } from "@/lib/seo/json-ld";
import { defaultSocialImage } from "@/lib/seo/page-metadata";
import { books, type Book } from "@/features/books/lib/books";
import {
  getBookChapterListResolved,
  loadBookManifest,
  type BookManifest,
} from "@/features/books/lib/book-reader-content";
import { loadBookFigures } from "@/features/books/lib/book-figures";
import { resolveToken, type FigureSpec } from "@/lib/figures";
import { getRuntimeFeatures } from "@/lib/runtime-features";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import {
  buildLocaleAlternates,
  localizeHref,
  type Locale,
} from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";

const CATALOG_PATH = "/buecher";

/** The figure the page leads with: how often homepages say AI, by the length of their text. */
const FINDING_FIGURE = "h01-bars";

interface LocalizedCatalogEntry {
  readonly book: Book;
  readonly manifest: BookManifest;
}

/** Missing locale bundles are excluded; a different language is never used. */
const loadLocalizedCatalog = cache(
  async (locale: Locale): Promise<readonly LocalizedCatalogEntry[]> => {
    const entries = await Promise.all(
      books.map(async (book) => {
        try {
          return {
            book,
            manifest: await loadBookManifest(book.id, locale),
          };
        } catch (error) {
          console.error(`[buecher] book "${book.id}" failed to load (${locale})`, error);
          return null;
        }
      }),
    );
    return entries.filter(
      (entry): entry is LocalizedCatalogEntry => entry !== null,
    );
  },
);

/**
 * The chart of the page, from the figure JSON of the book. Every printed number
 * goes through the token resolver, so it reads as it does in the chapters. A
 * book without this figure gets no chart.
 */
async function loadFinding(book: Book, locale: Locale): Promise<BookFinding | null> {
  try {
    const spec = (await loadBookFigures(book.id)).lookup(FINDING_FIGURE);
    // The export names the months of the scan ("2026-03 bis 2026-05"); the shared meta type does not list the field.
    const meta: (FigureSpec["meta"] & { readonly window?: string }) | undefined = spec?.meta;
    const months = /^(\d{4}-\d{2}) bis (\d{4}-\d{2})$/.exec(meta?.window ?? "");
    if (spec?.kind !== "bars" || !months) return null;
    const read = (key: string, field?: "range", digits?: number) =>
      resolveToken(spec, key, field, digits, locale);
    return {
      // Below 1 % one digit would hide the difference the factor speaks of; chapter 2 prints two as well.
      bars: spec.data.items.map(({ id, value }) => ({
        id,
        share: value ?? 0,
        value: read(id, undefined, value !== null && value < 1 ? 2 : undefined),
        length: read(`median_${id}`),
      })),
      factor: read("ratio"),
      range: read("ratio", "range"),
      pages: read("pages"),
      unread: read("no_text_sites"),
      from: months[1] as string,
      to: months[2] as string,
    };
  } catch (error) {
    console.error(`[buecher] finding of book "${book.id}" failed to load (${locale})`, error);
    return null;
  }
}

/** What the page shows: the manifest title, the resolved chapter list and the finding of the first published book. */
const loadEntry = cache(async (locale: Locale): Promise<BookEntry | null> => {
  const [published] = await loadLocalizedCatalog(locale);
  if (!published) return null;
  const { book, manifest } = published;
  try {
    const [chapters, finding] = await Promise.all([
      getBookChapterListResolved(book.id, locale),
      loadFinding(book, locale),
    ]);
    return {
      book,
      display: { ...getBookDisplay(book, locale), title: manifest.title },
      chapters,
      finding,
    };
  } catch (error) {
    console.error(`[buecher] book "${book.id}" failed to load (${locale})`, error);
    return null;
  }
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const localizedCatalog = await loadLocalizedCatalog(locale);
  const copy = BOOK_PAGE_COPY[locale];
  const localizedPath = localizeHref(CATALOG_PATH, locale);
  const alternates = buildLocaleAlternates(
    CATALOG_PATH,
    contentLocalesForPath(CATALOG_PATH),
  );

  return {
    title: copy.metadata.title,
    description: copy.metadata.description(localizedCatalog.length),
    robots: { index: true, follow: true },
    alternates: { ...alternates, canonical: localizedPath },
    openGraph: {
      title: copy.metadata.openGraphTitle(localizedCatalog.length),
      description: copy.metadata.openGraphDescription,
      url: `${SITE_URL}${localizedPath}`,
      locale: locale === "de" ? "de_DE" : "en_GB",
      alternateLocale: [locale === "de" ? "en_GB" : "de_DE"],
      type: "website",
      images: [defaultSocialImage(locale)],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.metadata.openGraphTitle(localizedCatalog.length),
      description: copy.metadata.openGraphDescription,
      images: [defaultSocialImage(locale)],
    },
  };
}

export default async function BuecherPage() {
  const locale = await getRequestLocale();
  const localizedCatalog = await loadLocalizedCatalog(locale);
  const copy = BOOK_PAGE_COPY[locale];
  const localizedPath = localizeHref(CATALOG_PATH, locale);
  const localizedBooks = localizedCatalog.map(({ book, manifest }) => ({
    book,
    manifest,
    display: getBookDisplay(book, locale),
  }));
  const graph = {
    "@context": "https://schema.org" as const,
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}${localizedPath}#collection`,
        name: copy.schema.collectionName,
        description: copy.schema.collectionDescription,
        inLanguage: locale === "de" ? "de-DE" : "en-GB",
        url: `${SITE_URL}${localizedPath}`,
        publisher: { "@id": ORG_ID },
        breadcrumb: { "@id": `${SITE_URL}${localizedPath}#breadcrumb` },
        hasPart: localizedBooks.map(({ book }) => ({
          "@id": `${SITE_URL}${localizeHref(book.readerHref, locale)}#book`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${SITE_URL}${localizedPath}#breadcrumb`,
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
            item: `${SITE_URL}${localizedPath}`,
          },
        ],
      },
      ...localizedBooks.map(({ book, display, manifest }) => ({
        "@type": "Book",
        "@id": `${SITE_URL}${localizeHref(book.readerHref, locale)}#book`,
        name: manifest.title,
        alternateName:
          locale === "de" ? book.subtitle : [book.title, display.subtitle],
        description: display.description,
        author: { "@id": PERSON_ID },
        publisher: { "@id": ORG_ID },
        bookFormat: "https://schema.org/EBook",
        inLanguage: locale === "de" ? "de-DE" : "en-GB",
        isAccessibleForFree: true,
        numberOfPages: book.pageCount,
        educationalLevel: "Beginner",
        learningResourceType: copy.schema.freeReadingEdition,
        url: `${SITE_URL}${localizeHref(book.readerHref, locale)}`,
      })),
    ],
  };
  const { account: accountEnabled } = getRuntimeFeatures();
  const entry = await loadEntry(locale);

  return (
    <>
      <JsonLd data={graph} id="buecher-jsonld" />
      <BuecherContent
        accountEnabled={accountEnabled}
        locale={locale}
        entry={entry}
      />
    </>
  );
}
