import Link from "next/link";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H1,
  SITE_H3,
  SITE_LEAD,
  SITE_LINK,
} from "@/components/site/classes";
import { quantityFor, resolveToken, type FigureSpec } from "@/lib/figures";
import type { Book } from "@/features/books/lib/books";
import type { BookChapterMeta, ResolvedLanding } from "@/features/books/lib/book-reader-content";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { getCompanionCourse, type LocalizedBookDisplay } from "@/features/books/lib/book-copy";
import { LANDING_COPY, type BookPageText } from "./book-landing-copy";
import { ChapterRows } from "./chapter-list";
import { CoverPoster } from "./reel/cover-poster";
import "@/components/site/bands.css";
import "./book-landing.css";

/**
 * The page about one book: the title, where its numbers hold and the way into
 * chapter 1 beside the book's headline share, drawn as 1.000 squares, then the
 * main result of each chapter, then what the numbers rest on and what they do
 * not show. Nothing collapses.
 *
 * Server component. The numeral and the share come from the headline figure
 * JSON (landing.headlineRef), the sentences from book-landing-copy.ts with
 * their number tokens resolved.
 */

interface BookLandingProps {
  readonly book: Book;
  readonly display: LocalizedBookDisplay;
  readonly chapters: readonly BookChapterMeta[];
  readonly landing: Pick<ResolvedLanding, "headlineRef" | "explorerChapter">;
  /** The words of this book's page, with the number tokens resolved. */
  readonly text: BookPageText;
  /** The figure the headline share comes from; the page shows no field without it. */
  readonly headline: FigureSpec | undefined;
  readonly locale: Locale;
  /** Where the PDF button goes (login with next=), or null when accounts are off. */
  readonly pdfHref: string | null;
}

function formatReviewDate(value: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

const NOTE = "mt-3 max-w-[62ch] text-[1.0625rem] leading-relaxed text-pretty";

export function BookLanding({ book, display, chapters, landing, text, headline, locale, pdfHref }: BookLandingProps) {
  const copy = LANDING_COPY[locale];
  const ref = /^([a-z0-9][a-z0-9_-]*)\.([A-Za-z0-9_]+)$/i.exec(landing.headlineRef);
  const key = ref?.[2] as string;
  const quantity = headline && ref ? quantityFor(headline, key) : undefined;
  const first = chapters[0];
  const explorer = chapters.find((c) => c.slug === landing.explorerChapter);
  const share = quantity ? quantity.value / 100 : null;
  // The token resolver, so the share reads as it does in the chapters ("3,8 %" in German, "3.8%" in English).
  const value = headline && quantity ? resolveToken(headline, key, "value", undefined, locale) : null;
  const squares = share === null ? 0 : Math.floor(share * 1000 + 1e-9);

  return (
    <>
      <section data-band="blue" data-book-stage="" aria-label={copy.stageAria}>
        <div className={`${SITE_CONTAINER} grid items-start gap-x-16 gap-y-10 pb-12 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:pb-20 lg:pt-20`}>
          <div>
            <h1 id="book-title" className={`${SITE_H1} max-w-[12ch]`}>
              {display.title}
            </h1>
            <p className={`${SITE_LEAD} mt-5 max-w-[34ch]`}>{display.subtitle}</p>
            <p className="mt-3 max-w-[48ch] text-[1.0625rem] leading-relaxed text-pretty" data-book-scope="">
              {text.scope}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              {first ? (
                <Link href={localizeHref(`/buecher/${book.id}/${first.slug}`, locale)} className={SITE_BUTTON} data-book-start="">
                  {copy.readChapter(1)}
                </Link>
              ) : null}
              {pdfHref ? (
                <Link href={pdfHref} className={SITE_BUTTON_QUIET} data-book-pdf="">
                  {copy.pdf(book.pageCount)}
                </Link>
              ) : null}
              {explorer ? (
                <Link href={`${localizeHref(`/buecher/${book.id}/${explorer.slug}`, locale)}#wo-stehe-ich`} className={SITE_LINK} data-book-explorer="">
                  {copy.explorer}
                </Link>
              ) : null}
            </div>
            <p className="mt-5 text-[1.0625rem] leading-relaxed text-[var(--day-soft)]">
              {book.author}, {display.edition}
              <br />
              {copy.free(book.readingTimeMinutes)}
            </p>
          </div>

          {share !== null && value ? (
            <figure aria-labelledby="book-headline" className="min-w-0">
              <h2 id="book-headline" className="max-w-[26ch] font-headline text-[1.625rem] font-semibold leading-[1.15] tracking-[-0.01em] text-balance lg:text-[2rem]">
                <span data-book-numeral="">{value}</span> {text.headlineTail}
              </h2>
              <p className="mt-3 max-w-[62ch] text-[0.9375rem] leading-snug text-[var(--day-soft)] text-pretty" data-book-source="">
                {text.source}
              </p>
              <div className="bl-field mt-6">
                <CoverPoster share={share} label={copy.posterLabel(squares, `${value} ${text.headlineTail}`)} />
              </div>
              <figcaption className="mt-3 text-[0.9375rem] text-[var(--day-soft)]">{copy.unitLine}</figcaption>
            </figure>
          ) : null}
        </div>
      </section>

      <div className={`${SITE_CONTAINER} pb-16 pt-12 lg:pb-28 lg:pt-24`}>
        <ChapterRows bookId={book.id} chapters={chapters} locale={locale} heading={copy.chaptersHeading} findings={text.findings} />

        <div className="mt-8 grid gap-x-16 gap-y-10 border-t border-foreground pt-10 lg:mt-12 lg:grid-cols-2 lg:pt-14">
          <section data-book-basis="">
            <h2 className={SITE_H3}>{copy.basisHeading}</h2>
            <p className={NOTE}>{text.basis}</p>
            <p className={NOTE}>
              {text.privacy} {copy.reviewed(formatReviewDate(book.lastReviewed, locale))}
            </p>
          </section>
          <section data-book-limits="">
            <h2 className={SITE_H3}>{copy.limitsHeading}</h2>
            <p className={NOTE}>{text.limits}</p>
            <p className={NOTE}>{text.method}</p>
          </section>
        </div>

        <div className="mt-10 lg:mt-14">
          <p className="max-w-[62ch] text-[1.0625rem] leading-relaxed text-pretty">{text.course}</p>
          <p className="mt-1 flex flex-wrap gap-x-8">
            <Link href={localizeHref(book.relatedResourceHref, locale)} className={SITE_LINK}>
              {copy.toCourse(getCompanionCourse(book, locale))}
            </Link>
            <Link href={localizeHref("/buecher", locale)} className={SITE_LINK}>
              {copy.backToCatalog}
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
