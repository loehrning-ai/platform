import Link from "next/link";
import type { Book } from "@/features/books/lib/books";
import { BOOK_PAGE_COPY, type LocalizedBookDisplay } from "@/features/books/lib/book-copy";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H1,
  SITE_LEAD,
  SITE_LINK,
} from "@/components/site/classes";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { FindingChart, type BookFinding } from "@/features/books/library/finding-chart";
import "@/components/site/bands.css";

/**
 * /buecher while there is one book: one band that says what the book is about,
 * sends the reader to it, and shows one of its findings as a chart. The
 * chapters, the results and the sources are on the page of the book. A second
 * published book needs a list here, not a second band (page.locale.test.tsx
 * says so).
 */

export interface BookEntry {
  readonly book: Book;
  /** Display copy, with the title from the locale's manifest. */
  readonly display: LocalizedBookDisplay;
  /** Slug of chapter 1, or null for a book without chapters. */
  readonly firstChapter: string | null;
  /** The chart of the page, or null when the book has no such figure. */
  readonly finding: BookFinding | null;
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

  const { book, display, firstChapter, finding } = entry;
  const pdfLoginHref =
    accountEnabled && book.pdfPath
      ? `${localizeHref("/login", locale)}?next=${encodeURIComponent(book.pdfPath)}`
      : null;

  return (
    <article
      id={book.id}
      data-band="sky"
      data-testid="book-card"
      aria-labelledby="buecher-heading"
      className="scroll-mt-24"
    >
      <div className={`${SITE_CONTAINER} grid items-start gap-x-12 gap-y-10 pb-12 pt-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:pb-24 lg:pt-20 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] xl:gap-x-16`}>
        <div>
          <h1 id="buecher-heading" className={`${SITE_H1} max-w-[14ch]`}>
            {copy.heading}
          </h1>
          <p className={`${SITE_LEAD} mt-5 max-w-[44ch]`} data-book-lead="">
            {copy.lede(display.title, book.readingTimeMinutes)}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href={localizeHref(book.readerHref, locale)}
              aria-label={`${copy.openBook}: ${display.title}`}
              className={SITE_BUTTON}
              data-book-open=""
            >
              {copy.openBook}
            </Link>
            {firstChapter ? (
              <Link
                href={localizeHref(`/buecher/${book.id}/${firstChapter}`, locale)}
                aria-label={`${copy.readChapter(1)}: ${display.title}`}
                className={SITE_BUTTON_QUIET}
                data-book-start=""
              >
                {copy.readChapter(1)}
              </Link>
            ) : null}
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
    </article>
  );
}
