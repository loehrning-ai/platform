import type { CSSProperties } from "react";
import type { Locale } from "@/lib/i18n/locale";
import { BOOK_PAGE_COPY } from "@/features/books/lib/book-copy";
import { FactorText } from "@/features/books/reader/factor-text";

/** One bar of the finding, with its numbers already written in the page's language. */
export interface FindingBar {
  readonly id: string;
  /** Share of the homepages with the word, in percent. */
  readonly share: number;
  /** The share as printed ("11,6 %"). */
  readonly value: string;
  /** Median text length of the group ("20.610"). */
  readonly length: string;
}

/**
 * The finding the page leads with: figure `h01-bars` of the book, five groups
 * of homepages from the shortest to the longest. Every number comes from the
 * figure JSON.
 */
export interface BookFinding {
  readonly bars: readonly FindingBar[];
  /** Longest against shortest group ("62") and the ends of its interval ("35" and "166"). */
  readonly factor: string;
  readonly low: string;
  readonly high: string;
  /** Homepages in the figure, and those left out because no text was read. */
  readonly pages: string;
  readonly unread: string;
  /** First and last month of the scan, "2026-03" and "2026-05". */
  readonly from: string;
  readonly to: string;
}

/** "März bis Mai 2026"; two years are both named. */
function period(from: string, to: string, locale: Locale): string {
  const month = (value: string, year: boolean) =>
    new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
      month: "long",
      year: year ? "numeric" : undefined,
      timeZone: "UTC",
    }).format(new Date(`${value}-01T00:00:00Z`));
  const sameYear = from.slice(0, 4) === to.slice(0, 4);
  return `${month(from, !sameYear)} ${locale === "de" ? "bis" : "to"} ${month(to, true)}`;
}

/** Five bars on the ground of the band. Each bar carries its value, so no axis is needed. */
export function FindingChart({ finding, locale }: { readonly finding: BookFinding; readonly locale: Locale }) {
  const copy = BOOK_PAGE_COPY[locale].catalog.finding;
  const peak = Math.max(...finding.bars.map((bar) => bar.share));
  return (
    <figure aria-labelledby="book-finding" className="min-w-0" data-book-finding="">
      <h2 id="book-finding" className="max-w-[30ch] font-headline text-[1.625rem] font-semibold leading-[1.15] tracking-[-0.01em] text-balance lg:text-[2rem]">
        <FactorText text={copy.claim(finding.factor)} />
      </h2>
      <p className="mt-3 max-w-[60ch] text-[1.0625rem] leading-snug text-[var(--day-soft)] text-pretty">{copy.reading}</p>
      <ol className="mt-5 grid grid-cols-5 gap-x-2 [--plot:10rem] sm:gap-x-4 sm:[--plot:14rem] lg:[--plot:17rem]">
        {finding.bars.map((bar, index) => (
          <li key={bar.id}>
            <span className="sr-only">{copy.bar(index + 1, bar.length, bar.value)}</span>
            <span aria-hidden="true" className="flex flex-col">
              <span className="flex h-[calc(var(--plot)+2rem)] flex-col justify-end border-b border-[var(--day-ink)]">
                <span className="pb-1.5 text-center text-[1.0625rem] font-bold leading-none tabular-nums sm:text-xl">{bar.value}</span>
                <span
                  className="block min-h-0.5 bg-[#2747b5] forced-colors:bg-[CanvasText]"
                  style={{ height: `calc(var(--plot) * ${(bar.share / peak).toFixed(4)})` } as CSSProperties}
                  data-finding-bar={bar.id}
                />
              </span>
              <span className="pt-2 text-center text-[0.9375rem] leading-tight tabular-nums sm:text-[1.0625rem]">{bar.length}</span>
            </span>
          </li>
        ))}
      </ol>
      <figcaption className="mt-4 max-w-[68ch] text-[0.9375rem] leading-snug text-[var(--day-soft)] text-pretty" data-book-source="">
        {copy.source({ ...finding, period: period(finding.from, finding.to, locale) })}
      </figcaption>
    </figure>
  );
}
