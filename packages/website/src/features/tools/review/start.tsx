"use client";

import { SITE_BUTTON, SITE_CONTAINER, SITE_H1, SITE_H3, SITE_LEAD } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { EXAMPLE } from "./cases";
import { viewDoc } from "./documents";
import { REVIEW_COPY } from "./review-copy";
import { Sheet } from "./sheet";
import "@/components/site/bands.css";

/** The start screen: the question, a real pair of sheets and one button. */
export function StartScreen({ locale, onStart }: { readonly locale: Locale; readonly onStart: () => void }) {
  const copy = REVIEW_COPY[locale].start;
  return (
    <div>
      <header data-band="sky">
        <div
          className={`${SITE_CONTAINER} grid gap-x-12 gap-y-10 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:pt-16`}
        >
          <div className="lg:pb-20">
            <h1 className={`${SITE_H1} max-w-[15ch]`}>{copy.title}</h1>
            <p className={`${SITE_LEAD} mt-6 max-w-[48ch]`}>{copy.lead}</p>
            <button type="button" className={`${SITE_BUTTON} mt-7 min-h-14 px-8`} onClick={onStart}>
              {copy.button}
            </button>
            <p className="mt-4 max-w-[48ch] text-[1.0625rem] leading-relaxed">{copy.length}</p>
          </div>
          <div
            role="img"
            aria-label={copy.picture}
            className="relative h-[42rem] overflow-hidden sm:h-[38rem] lg:h-auto lg:min-h-[39rem]"
          >
            <Sheet
              view={viewDoc(EXAMPLE.originals[0], locale)}
              locale={locale}
              className="absolute left-2 top-2 w-[min(19rem,90%)] sm:w-[25rem]"
            />
            <Sheet
              view={viewDoc(EXAMPLE.draft, locale, EXAMPLE.flaw)}
              locale={locale}
              className="absolute right-2 top-[14.5rem] w-[min(19rem,90%)] sm:top-[15.75rem] sm:w-[28rem] lg:right-3"
            />
          </div>
        </div>
      </header>
      <dl className={`${SITE_CONTAINER} py-14 lg:py-20`}>
        {copy.facts.map((fact) => (
          <div
            key={fact.title}
            className="grid gap-x-12 gap-y-1 border-t border-foreground py-5 last:border-b lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
          >
            <dt className={SITE_H3}>{fact.title}</dt>
            <dd className="max-w-[60ch] text-[1.0625rem] leading-relaxed">{fact.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
