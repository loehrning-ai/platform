import type { ReactNode } from "react";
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
import { formatDecimal, quantityFor, resolveToken, type FigureSpec } from "@/lib/figures";
import type { Book } from "@/features/books/lib/books";
import type { BookChapterMeta, ResolvedLanding } from "@/features/books/lib/book-reader-content";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import type { LocalizedBookDisplay } from "@/features/books/lib/book-copy";
import { LANDING_COPY } from "./book-landing-copy";
import { ChapterRows } from "./chapter-list";
import { CoverPoster } from "./reel/cover-poster";
import "@/components/site/bands.css";
import "./book-landing.css";

/**
 * The page about one book: the title, the way into chapter 1 and what to
 * expect beside the book's headline share, drawn as 1.000 squares, then the
 * main result of each chapter, then what the numbers rest on. On a phone the
 * share stands before what to expect. Nothing collapses.
 *
 * Server component. The numeral and the share come from the headline figure
 * JSON (landing.headlineRef), the facts and the explainer from the manifest
 * with their number tokens resolved.
 */

interface BookLandingProps {
  readonly book: Book;
  readonly display: LocalizedBookDisplay;
  readonly chapters: readonly BookChapterMeta[];
  readonly landing: ResolvedLanding;
  /** The figure the headline share comes from; the page shows no field without it. */
  readonly headline: FigureSpec | undefined;
  readonly locale: Locale;
  /** Where the PDF button goes (login with next=), or null when accounts are off. */
  readonly pdfHref: string | null;
  /** Further `LandingRow`s below the facts. */
  readonly children?: ReactNode;
}

export function BookLanding({ book, display, chapters, landing, headline, locale, pdfHref, children }: BookLandingProps) {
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
  const n = quantity ? (quantity.n ?? headline?.n) : undefined;
  const tail = landing.headlineTail ?? copy.defaultTail;

  return (
    <>
      <section data-band="blue" data-book-stage="" aria-label={copy.stageAria}>
        <div className={`${SITE_CONTAINER} grid items-start gap-x-16 gap-y-10 pb-12 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-[auto_1fr] lg:pb-20 lg:pt-20`}>
          <div>
            <h1 id="book-title" className={`${SITE_H1} max-w-[12ch]`}>
              {display.title}
            </h1>
            <p className={`${SITE_LEAD} mt-5 max-w-[34ch]`}>{display.subtitle}</p>
            <p className="mt-3 text-[1.0625rem] text-[var(--day-soft)]">
              {book.author}, {display.edition}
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
          </div>

          {share !== null && value ? (
            <figure aria-labelledby="book-headline" className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <h2 id="book-headline" className="max-w-[26ch] font-headline text-[1.625rem] font-semibold leading-[1.15] tracking-[-0.01em] text-balance lg:text-[2rem]">
                <span data-book-numeral="">{value}</span> {tail}
              </h2>
              {landing.sourceLine ? (
                <p className="mt-3 max-w-[62ch] text-[0.9375rem] leading-snug text-[var(--day-soft)] text-pretty" data-book-source="">
                  {landing.sourceLine}
                </p>
              ) : null}
              <div className="bl-field mt-6">
                <CoverPoster share={share} label={copy.posterLabel(squares, `${value} ${tail.replace(/\.$/, "")}`)} />
              </div>
              {n !== undefined ? (
                <figcaption className="mt-3 text-[0.9375rem] text-[var(--day-soft)]">{copy.unitLine(formatDecimal(n, 0, false, locale))}</figcaption>
              ) : null}
            </figure>
          ) : null}

          {landing.explainer ? (
            <div className="border-t border-[var(--day-line)] pt-5 lg:self-end">
              <h2 className={SITE_H3}>{landing.explainer.heading}</h2>
              <p className="mt-2 max-w-[52ch] text-[1.0625rem] leading-relaxed text-pretty">{landing.explainer.text}</p>
            </div>
          ) : null}
        </div>
      </section>

      <div className={`${SITE_CONTAINER} pb-16 pt-12 lg:pb-28 lg:pt-24`}>
        <ChapterRows bookId={book.id} chapters={chapters} locale={locale} heading={copy.chaptersHeading} show="findings" />

        <div className="mt-16 border-b border-foreground lg:mt-28">
          {landing.facts.length > 0 ? (
            <LandingRow title={copy.factsHeading}>
              <dl aria-label={copy.factsHeading} className="grid gap-x-8 gap-y-3 sm:grid-cols-3">
                {landing.facts.map((fact) => (
                  <div key={fact.label} className="flex flex-col-reverse justify-end">
                    <dt className="text-muted-foreground">{fact.label}</dt>
                    <dd className="font-bold tabular-nums">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </LandingRow>
          ) : null}
          {children}
          {pdfHref ? null : (
            <LandingRow title={copy.pdfHeading}>
              <p>{copy.pdfUnavailable}</p>
            </LandingRow>
          )}
        </div>
      </div>
    </>
  );
}

/** One fact about the book: what it is on the left, the text on the right. */
export function LandingRow({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <section className="grid gap-x-16 gap-y-2 border-t border-foreground py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:py-8">
      <h2 className={SITE_H3}>{title}</h2>
      <div className="max-w-[65ch] text-[1.0625rem] leading-relaxed text-pretty">{children}</div>
    </section>
  );
}
