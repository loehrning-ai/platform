import Link from "next/link";
import type { BookChapterMeta } from "@/features/books/lib/book-reader-content";
import { SITE_H2, SITE_ROW, SITE_ROW_TITLE } from "@/components/site/classes";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { chapterAnswer } from "./book-landing-copy";

/**
 * The chapters of the book as a visible list of links. `ChapterList` is the
 * compact list at the end of a chapter: it replaces the contents sheet of the
 * phone reader, which was a collapsible, and marks the current chapter with
 * aria-current. `ChapterRows` is the wide list of the two pages about the
 * book. Server markup, no script.
 */

const COPY = {
  de: { heading: "Alle Kapitel", aria: "Alle Kapitel des Buchs" },
  en: { heading: "All chapters", aria: "All chapters of the book" },
} as const;

export function ChapterList({
  bookId,
  chapters,
  currentSlug,
  locale,
}: {
  readonly bookId: string;
  readonly chapters: readonly BookChapterMeta[];
  readonly currentSlug?: string;
  readonly locale: Locale;
}) {
  const copy = COPY[locale];
  return (
    <nav aria-label={copy.aria} data-chapter-list className="mt-10 border-t-2 border-foreground pt-3">
      <h2 className="text-lg font-bold tracking-tight text-foreground">{copy.heading}</h2>
      <ol className="mt-2 grid min-w-0 sm:grid-cols-2 sm:gap-x-8">
        {chapters.map((chapter, index) => {
          const current = chapter.slug === currentSlug;
          return (
            <li key={chapter.slug} className="min-w-0 border-b border-hairline">
              <Link
                href={localizeHref(`/buecher/${bookId}/${chapter.slug}`, locale)}
                aria-current={current ? "page" : undefined}
                hrefLang={locale}
                lang={locale}
                className="group grid min-h-11 min-w-0 grid-cols-[2rem_minmax(0,1fr)] items-center gap-3 py-2 text-foreground outline-none hover:bg-brand-orange hover:text-background focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-brand-orange active:translate-y-px active:bg-foreground active:text-background"
              >
                <span className="font-bold tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                <span className={`min-w-0 break-words leading-snug ${current ? "font-bold underline decoration-2 underline-offset-4" : "font-medium"}`}>
                  {chapter.title}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * One row per chapter. `show="answers"` (/buecher) says which question the
 * chapter answers. `show="findings"` (the page of the book) prints its hero
 * number and the claim that belongs to it, both from the manifest.
 */
export function ChapterRows({
  bookId,
  chapters,
  locale,
  heading,
  show,
}: {
  readonly bookId: string;
  readonly chapters: readonly BookChapterMeta[];
  readonly locale: Locale;
  readonly heading: string;
  readonly show: "answers" | "findings";
}) {
  const findings = show === "findings";
  return (
    <nav aria-label={COPY[locale].aria} data-chapter-list="">
      <h2 className={`${SITE_H2} max-w-[20ch]`}>{heading}</h2>
      <ol className="mt-8 border-b border-foreground lg:mt-12">
        {chapters.map((chapter) => {
          const text = findings ? (chapter.band?.claim ?? chapterAnswer(chapter.slug, locale)) : (chapterAnswer(chapter.slug, locale) ?? chapter.band?.claim);
          return (
            <li key={chapter.slug} className="border-t border-foreground">
              <Link
                href={localizeHref(`/buecher/${bookId}/${chapter.slug}`, locale)}
                hrefLang={locale}
                lang={locale}
                className={`${SITE_ROW} grid gap-x-10 gap-y-1.5 py-5 lg:py-6 ${
                  findings
                    ? "sm:grid-cols-[11rem_minmax(0,1fr)] lg:grid-cols-[17rem_minmax(0,1fr)]"
                    : "md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-x-16"
                }`}
              >
                {findings ? (
                  <span
                    className="font-headline text-[2.25rem] font-semibold leading-none tracking-[-0.018em] proportional-nums lg:text-[3.25rem]"
                    data-chapter-numeral={chapter.band ? "" : undefined}
                  >
                    {chapter.band?.numeral}
                  </span>
                ) : null}
                {findings ? (
                  <span className="block min-w-0">
                    <span className={`${SITE_ROW_TITLE} block`}>{chapter.title}</span>
                    {text ? <span className="mt-1.5 block max-w-[62ch] text-[1.0625rem] leading-relaxed text-muted-foreground text-pretty">{text}</span> : null}
                  </span>
                ) : (
                  <>
                    <span className={`${SITE_ROW_TITLE} block`}>{chapter.title}</span>
                    {text ? <span className="block max-w-[62ch] text-[1.0625rem] leading-relaxed text-muted-foreground text-pretty md:pt-0.5">{text}</span> : null}
                  </>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
