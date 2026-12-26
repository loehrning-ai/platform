import Link from "next/link";

import { SITE_BUTTON_QUIET, SITE_CONTAINER, SITE_H1, SITE_H2, SITE_LEAD, SITE_LINK } from "@/components/site/classes";
import { localizeHref, type Locale } from "@/lib/i18n/locale";

import { Activity } from "../activities";
import { mailById, type Mail } from "../data/mails";
import type { Lesson } from "../lessons/types";
import { COURSE, COURSE_PATH, DECK, lessonPath, LESSONS, STEPS, stepOf } from "../program";
import { MarkDone } from "./mark-done";
import { OwnFirm } from "./own-firm";
import { Rich } from "./rich";
import { Story } from "./story";
import "@/components/site/bands.css";
import "./course.css";

const COPY = {
  de: {
    place: (at: number, step: number, title: string) => `Lektion ${at} von ${LESSONS.length}. Schritt ${step}: ${title}`,
    next: "Als Nächstes",
    deck: "Für die Runde mit der Leitung",
    sources: "Quellen und Grenzen",
    invented: "Speichenhof ist eine erfundene Firma. Die Mails hat eine KI für diesen Kurs geschrieben, die Zeiten sind angenommen. Echt sind die Antworten von Claude vom 26. Dezember 2026.",
    checked: "Zuletzt geprüft am 26. Dezember 2026.",
  },
  en: {
    place: (at: number, step: number, title: string) => `Lesson ${at} of ${LESSONS.length}. Step ${step}: ${title}`,
    next: "Next",
    deck: "For the round with your leadership team",
    sources: "Sources and limits",
    invented: "Speichenhof is an invented company. An AI wrote the emails for this course, and the times are assumed. Claude’s answers are real, from 26 December 2026.",
    checked: "Last checked on 26 December 2026.",
  },
} as const;

const SMALL = "max-w-[70ch] text-[1.0625rem] leading-relaxed";

export function LessonPage({ lesson, locale }: { readonly lesson: Lesson; readonly locale: Locale }) {
  const position = LESSONS.findIndex((entry) => entry.slug === lesson.slug);
  const entry = LESSONS[position]!;
  const next = LESSONS[position + 1];
  const step = stepOf(entry.step);
  // After the last lesson: the same story, for the people who decide.
  const onward = next ? { href: lessonPath(next.slug), title: next.title, summary: next.summary } : DECK;
  const copy = COPY[locale];
  const mails: Record<string, Mail> = {};
  for (const item of lesson.story.steps) if (item.mail) mails[item.mail.id] ??= mailById(item.mail.id, locale);

  const exercise = (
    <section aria-labelledby="exercise-heading" className={`${SITE_CONTAINER} py-16 lg:py-28`}>
      <h2 id="exercise-heading" className={SITE_H2}>{lesson.exercise.heading[locale]}</h2>
      <p className={`${SITE_LEAD} mt-3`}>{lesson.exercise.intro[locale]}</p>
      <div className="mt-8 lg:mt-10"><Activity id={lesson.exercise.id} locale={locale} /></div>
      {lesson.tool && (
        <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-foreground pt-8">
          <p className="max-w-[46ch] flex-1 basis-72 text-lg leading-relaxed">{lesson.tool.text[locale]}</p>
          <Link href={localizeHref(lesson.tool.href, locale)} className={SITE_BUTTON_QUIET}>{lesson.tool.label[locale]}</Link>
        </div>
      )}
    </section>
  );

  return (
    <article>
      <Story story={lesson.story} band={step.band} locale={locale} mails={mails}>
        <p><Link href={localizeHref(COURSE_PATH, locale)} className={SITE_LINK}>{COURSE.title[locale]}</Link></p>
        <h1 className={`${SITE_H1} mt-6 max-w-[14ch] lg:mt-auto`}>{entry.title[locale]}</h1>
        <p className={`${SITE_LEAD} mt-5 max-w-[32ch]`}><Rich text={lesson.lead[locale]} locale={locale} /></p>
        <p className="mt-6 text-[1.0625rem] leading-relaxed lg:mb-auto">{copy.place(position + 1, STEPS.indexOf(step) + 1, step.title[locale])}</p>
      </Story>

      {/* The last lesson ends with the plan, so its own questions come first. */}
      {next ? exercise : null}
      <OwnFirm lesson={lesson} band={step.band} locale={locale} />
      {next ? null : exercise}

      <footer className={`${SITE_CONTAINER} py-16 lg:py-24`}>
        <MarkDone slug={lesson.slug} />
        <Link href={localizeHref(onward.href, locale)} className="group mb-20 block outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-solid focus-visible:outline-foreground">
          <span className="text-[1.0625rem]">{next ? copy.next : copy.deck}</span>
          <span className={`${SITE_H1} mt-2 block max-w-[16ch] group-hover:underline group-hover:decoration-[3px] group-hover:underline-offset-[0.12em]`}>{onward.title[locale]}</span>
          <span className={`${SITE_LEAD} mt-4 block`}>{onward.summary[locale]}</span>
        </Link>

        <details className="border-t border-foreground pt-4">
          <summary className="min-h-11 cursor-pointer py-2 text-[1.0625rem] font-bold">{copy.sources}</summary>
          <div className={`${SMALL} mt-3 space-y-4`}>
            <p>{copy.invented}</p>
            {lesson.notes?.map((note, index) => <p key={index}><Rich text={note[locale]} locale={locale} /></p>)}
            {lesson.sources.length > 0 && (
              <ul className="space-y-4">
                {lesson.sources.map((source) => (
                  <li key={source.href}>
                    <a href={source.href} className="font-bold underline decoration-1 underline-offset-[3px] hover:decoration-2">{source.title}</a>, {source.publisher}. {source.note[locale]}
                  </li>
                ))}
              </ul>
            )}
            <p>{copy.checked}</p>
          </div>
        </details>
      </footer>
    </article>
  );
}
