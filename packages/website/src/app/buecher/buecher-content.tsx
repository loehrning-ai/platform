import Link from "next/link";
import type { Book } from "@/features/books/lib/books";
import type { BookChapterMeta } from "@/features/books/lib/book-reader-content";
import { MIN_CELL } from "@/features/books/explorer/model";
import { ChapterRows } from "@/features/books/reader/chapter-list";
import {
  BOOK_PAGE_COPY,
  getCompanionCourse,
  type LocalizedBookDisplay,
} from "@/features/books/lib/book-copy";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H1,
  SITE_LEAD,
  SITE_LINK,
} from "@/components/site/classes";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { FindingChart, type BookFinding } from "./finding-chart";
import "@/components/site/bands.css";

/**
 * /buecher while there is one book: what it is about and the way into chapter
 * 1 beside one of its findings as a chart, then what each chapter answers. The
 * page of the book has its headline share, the results and the sources. A
 * second published book needs a new layout, not a second row of this one
 * (page.locale.test.tsx says so).
 */

export interface BookEntry {
  readonly book: Book;
  /** Display copy, with the title from the locale's manifest. */
  readonly display: LocalizedBookDisplay;
  readonly chapters: readonly BookChapterMeta[];
  /** The chart of the page, or null when the book has no such figure. */
  readonly finding: BookFinding | null;
}

function formatReviewDate(value: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

export function BuecherContent({
  accountEnabled,
  locale,
  entry,
}: {
  readonly accountEnabled: boolean;
  readonly locale: Locale;
  /** Null when the book could not be loaded in this language. */
  readonly entry: BookEntry | null;
}) {
  const copy = BOOK_PAGE_COPY[locale].catalog;
  if (!entry) {
    return (
      <div className={`${SITE_CONTAINER} pb-16 pt-10 lg:pb-28 lg:pt-20`}>
        <h1 className={`${SITE_H1} max-w-[14ch]`}>{copy.heading}</h1>
        <p className={`${SITE_LEAD} mt-6 max-w-[52ch] text-muted-foreground`}>{copy.missing}</p>
      </div>
    );
  }

  const { book, display, chapters, finding } = entry;
  const first = chapters[0];
  const landingHref = localizeHref(book.readerHref, locale);
  const pdfLoginHref =
    accountEnabled && book.pdfPath
      ? `${localizeHref("/login", locale)}?next=${encodeURIComponent(book.pdfPath)}`
      : null;

  return (
    <article id={book.id} data-testid="book-card" aria-labelledby="buecher-heading" className="scroll-mt-24">
      <header data-band="sky">
        <div className={`${SITE_CONTAINER} grid items-start gap-x-16 gap-y-10 pb-12 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:pb-20 lg:pt-20`}>
          <div>
            <h1 id="buecher-heading" className={`${SITE_H1} max-w-[14ch]`}>
              {copy.heading}
            </h1>
            <p className={`${SITE_LEAD} mt-5 max-w-[44ch]`} data-book-lead="">
              {copy.lede(display.title, book.readingTimeMinutes)}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {first ? (
                <Link
                  href={localizeHref(`/buecher/${book.id}/${first.slug}`, locale)}
                  aria-label={`${copy.readChapter(1)}: ${display.title}`}
                  className={SITE_BUTTON}
                  data-book-start=""
                >
                  {copy.readChapter(1)}
                </Link>
              ) : null}
              <Link
                href={landingHref}
                aria-label={`${copy.openBook}: ${display.title}`}
                className={SITE_BUTTON_QUIET}
                data-book-open=""
              >
                {copy.openBook}
              </Link>
            </div>
            {pdfLoginHref ? (
              <Link
                href={pdfLoginHref}
                aria-label={`${copy.pdfAfterLogin(book.pageCount)}: ${display.title}`}
                className={`${SITE_LINK} mt-3`}
                data-book-pdf=""
              >
                {copy.pdfAfterLogin(book.pageCount)}
              </Link>
            ) : null}
          </div>
          {finding ? <FindingChart finding={finding} locale={locale} /> : null}
        </div>
      </header>

      <div className={`${SITE_CONTAINER} pb-16 pt-12 lg:pb-28 lg:pt-24`}>
        <ChapterRows bookId={book.id} chapters={chapters} locale={locale} heading={copy.chaptersHeading} show="answers" />

        <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-1">
          <p className="max-w-[62ch] text-[1.0625rem] text-muted-foreground" data-book-provenance="">
            {copy.reviewed(formatReviewDate(book.lastReviewed, locale))}
            {display.adaptationNote ? ` ${copy.aggregates(MIN_CELL)}` : null}
          </p>
          <Link href={localizeHref(book.relatedResourceHref, locale)} className={SITE_LINK}>
            {copy.companion(getCompanionCourse(book, locale))}
          </Link>
        </div>
      </div>
    </article>
  );
}
