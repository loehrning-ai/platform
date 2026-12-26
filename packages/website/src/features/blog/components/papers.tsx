/**
 * The figure of each article as a sheet of paper: the dates of the EU AI Act,
 * and the first page of the question list. Both show what the article itself
 * says, from the same data, and both are cut off by the band they lie on. A
 * picture for the eye only, the article carries the text.
 */

import { SITE_PAPER } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import type { QuestionSheet } from "@/lib/vorlagen/question-sheet";
import { keepLegalRefsTogether } from "./legal-text";
import { AI_ACT_DATES } from "@/features/blog/articles/eu-ai-act-grundlagen/sections/dates";

const PAPER = `${SITE_PAPER} px-6 pb-10 pt-6 text-[#121212] sm:px-8 sm:pt-8`;
const PAPER_TITLE =
  "font-headline text-[1.375rem] font-semibold leading-[1.15] sm:text-[1.625rem]";

const DATES_TITLE = {
  de: "Ab wann der EU AI Act gilt",
  en: "When the EU AI Act applies",
} as const;

export function DatesPaper({ locale }: { readonly locale: Locale }) {
  return (
    <div aria-hidden="true" className={PAPER}>
      <p className={PAPER_TITLE}>{DATES_TITLE[locale]}</p>
      <div className="mt-5">
        {AI_ACT_DATES[locale].map((entry) => (
          <p
            key={entry.title}
            className="grid gap-x-6 border-t border-[#121212] py-3 text-base leading-snug sm:grid-cols-[9.5rem_minmax(0,1fr)]"
          >
            <span className="font-bold">{keepLegalRefsTogether(entry.date)}</span>
            <span>{entry.title}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

export function QuestionsPaper({ sheet }: { readonly sheet: QuestionSheet }) {
  return (
    <div aria-hidden="true" className={PAPER}>
      <p className={PAPER_TITLE}>{sheet.meta.title}</p>
      {sheet.groups.slice(0, 3).map((group) => (
        <div key={group.letter} className="mt-5 border-t border-[#121212] pt-3">
          <p className="font-bold">
            {group.letter}. {group.title}
          </p>
          {group.questions.map((question) => (
            <p
              key={question.number}
              className="mt-2 grid grid-cols-[1.5rem_minmax(0,1fr)] text-base leading-snug"
            >
              <span>{question.number}</span>
              <span>{question.text}</span>
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}
