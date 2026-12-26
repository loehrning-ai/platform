import Link from "next/link";

import { SITE_CONTAINER, SITE_H1, SITE_LEAD } from "@/components/site/classes";
import { localizeHref, type Locale } from "@/lib/i18n/locale";

import { DECK } from "../program";
import { CourseStory } from "./course-story";
import "@/components/site/bands.css";

const COPY = {
  de: {
    deck: "Für die Runde mit der Leitung",
    limits: "Was hier echt ist",
    text: "Speichenhof ist eine erfundene Firma. Die Mails hat eine KI für diesen Kurs geschrieben, die Zeiten sind angenommen. Echt sind die Antworten von Claude: Jede der 312 Mails ging am 26. Dezember 2026 viermal durch ein Modell, einmal je Einstellung.",
  },
  en: {
    deck: "For the round with your leadership team",
    limits: "What is real here",
    text: "Speichenhof is an invented company. An AI wrote the emails for this course, and the times are assumed. Claude’s answers are real: each of the 312 emails went through a model four times on 26 December 2026, once per setup.",
  },
} as const;

export function CoursePage({ locale }: { readonly locale: Locale }) {
  const copy = COPY[locale];
  return (
    <>
      <CourseStory locale={locale} />
      <div className={`${SITE_CONTAINER} py-16 lg:py-24`}>
        <Link href={localizeHref(DECK.href, locale)} className="group block outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-solid focus-visible:outline-foreground">
          <span className="text-[1.0625rem]">{copy.deck}</span>
          <span className={`${SITE_H1} mt-2 block max-w-[18ch] group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-[0.12em]`}>{DECK.title[locale]}</span>
          <span className={`${SITE_LEAD} mt-4 block`}>{DECK.summary[locale]}</span>
        </Link>
        <details className="mt-20 border-t border-foreground pt-4">
          <summary className="min-h-11 cursor-pointer py-2 text-[1.0625rem] font-bold">{copy.limits}</summary>
          <p className="mt-3 max-w-[70ch] text-[1.0625rem] leading-relaxed">{copy.text}</p>
        </details>
      </div>
    </>
  );
}
