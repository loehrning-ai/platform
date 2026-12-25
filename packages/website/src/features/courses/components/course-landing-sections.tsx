import type { JSX, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H2,
  SITE_H3,
  SITE_LINK,
  SITE_ROW,
} from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type {
  BaseLesson,
  CourseConfig,
} from "@/features/courses/core/types";
import type { LessonExercise } from "@/features/courses/lesson-engine/lib/types";
import {
  COURSE_PICTURE_HEIGHT,
  COURSE_PICTURE_WIDTH,
  coursePeoplePicture,
} from "./course-people-picture";

/**
 * The parts the four foundation course pages share (KI-Führerschein, KI und
 * Gesellschaft, EU AI Act, Mit KI arbeiten): the start block in the head, the
 * course picture, what the reader can do afterwards, the lesson plan and the
 * notes. Each page opens in its own way and shows its own piece of the course.
 */

/**
 * Keeps a number with its unit and a legal reference in one piece at a line
 * end: "45 Minuten", "92 %", "Art. 50 Abs. 4".
 */
export function unbroken(text: string): string {
  return text
    .replace(/(\d) (?=(?:%|Prozent|percent|Min\.|Minuten|minutes|mm)(?!\w))/g, "$1\u00a0")
    .replace(/\b((?:Art|Abs|Nr|lit)\.) (?=[\da-z]+\b)/g, "$1\u00a0")
    .replace(/\b(Artikel|Article|Anhang|Annex) (?=(?:\d+|[IVX]+)\b)/g, "$1\u00a0");
}

export function CourseLanding({
  courseId,
  lang,
  children,
}: {
  readonly courseId: string;
  readonly lang: string;
  readonly children: ReactNode;
}): JSX.Element {
  return (
    <article data-course-landing={courseId} lang={lang} className="pb-16 lg:pb-28">
      {children}
    </article>
  );
}

/** The main action, and what the course costs, takes and needs in plain words. */
export function CourseStart({
  href,
  label,
  secondary,
  facts,
  signInNote,
  progress,
}: {
  readonly href: string;
  readonly label: string;
  readonly secondary?: { readonly href: string; readonly label: string };
  readonly facts: string;
  /** Says so where the course cannot be opened (`courseSignInNote`). */
  readonly signInNote?: string;
  /** Renders nothing until the reader has finished a lesson. */
  readonly progress: ReactNode;
}): JSX.Element {
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Link href={href} prefetch={false} className={SITE_BUTTON}>
          {label}
        </Link>
        {secondary ? (
          <Link
            href={secondary.href}
            prefetch={false}
            className={SITE_BUTTON_QUIET}
          >
            {secondary.label}
          </Link>
        ) : null}
      </div>
      <p className="mt-5 max-w-[50ch] text-[1.0625rem] leading-relaxed">
        {unbroken(facts)}
      </p>
      {signInNote ? (
        <p
          data-course-sign-in-note
          className="mt-3 max-w-[50ch] text-[1.0625rem] font-bold leading-relaxed"
        >
          {signInNote}
        </p>
      ) : null}
      <div className="mt-5 max-w-sm empty:hidden" data-course-progress-card>
        {progress}
      </div>
    </>
  );
}

/**
 * The course's drawing (1440 x 630). A class with an aspect ratio crops it to
 * its subject; without one it shows whole. Decorative: the text beside it says
 * what the course is about.
 */
export function CoursePicture({
  slug,
  sizes,
  className,
}: {
  readonly slug: string;
  readonly sizes: string;
  readonly className?: string;
}): JSX.Element | null {
  const picture = coursePeoplePicture(slug);
  if (!picture) return null;
  return (
    <Image
      src={picture.src}
      width={COURSE_PICTURE_WIDTH}
      height={COURSE_PICTURE_HEIGHT}
      alt=""
      loading="eager"
      sizes={sizes}
      className={cx("block w-full object-cover", picture.focus, className)}
    />
  );
}

/**
 * What the reader can do afterwards: one sentence per row. `wide` puts the
 * heading beside the rows, for a page where they stand alone.
 */
export function CourseOutcomes({
  title,
  items,
  wide = false,
  children,
}: {
  readonly title: string;
  readonly items: readonly string[];
  readonly wide?: boolean;
  /** A short note below the rows, such as who the course is for. */
  readonly children?: ReactNode;
}): JSX.Element {
  return (
    <div
      className={cx(
        "min-w-0",
        wide &&
          "grid gap-x-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]",
      )}
    >
      <h2 className={SITE_H2}>{title}</h2>
      <ul
        className={cx(
          "mt-6 border-b border-border",
          wide ? "lg:mt-2" : "lg:mt-8",
        )}
        data-course-outcomes
      >
        {items.map((item) => (
          <li
            key={item}
            className="border-t border-border py-4 text-lg leading-snug text-pretty"
          >
            {unbroken(item)}
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}

/** The title of a course row that is a link. */
export const COURSE_ROW_TITLE =
  "text-lg font-bold leading-snug underline decoration-1 underline-offset-[5px] group-hover:decoration-[3px]";

export interface CoursePlanLesson {
  readonly id: string;
  readonly title: string;
  /** What the reader does in the lesson's exercise, from the course data. */
  readonly task?: string;
  readonly minutes: string;
  readonly href: string;
}

export interface CoursePlanModule {
  readonly id: string;
  readonly title: string;
  readonly lessons: readonly CoursePlanLesson[];
}

/** An exercise title is an instruction ("Sortiere zwölf Datenschnipsel"). */
export function lessonTask(lesson: BaseLesson): string | undefined {
  const title = lesson.exercise?.title;
  if (!title) return undefined;
  return /[.!?]$/.test(title) ? title : `${title}.`;
}

/**
 * Every lesson as a row under its module. Each row is a link, and the thin
 * underline of its title says so without a hover; the module names and the
 * list of outcomes above are plain text. The lessons sit behind the free
 * account, so the rows are plain links without prefetch: `src/proxy.ts` sends
 * a signed-out reader to the login and back, and the intro says so.
 */
export function CourseLessonPlan({
  title,
  intro,
  modules,
  children,
}: {
  readonly title: string;
  readonly intro: string;
  readonly modules: readonly CoursePlanModule[];
  /** The final quiz and the next course. */
  readonly children?: ReactNode;
}): JSX.Element {
  return (
    <section className={`${SITE_CONTAINER} pt-16 lg:pt-28`}>
      <div className="grid gap-x-16 gap-y-4 lg:grid-cols-2">
        <h2 className={SITE_H2}>{title}</h2>
        <p className="max-w-[52ch] text-lg leading-relaxed text-muted-foreground lg:pt-2">
          {intro}
        </p>
      </div>
      <ol className="mt-8 border-b border-foreground lg:mt-12" data-course-plan>
        {modules.map((module) => (
          <li
            key={module.id}
            className="grid border-t border-foreground lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-x-12"
          >
            <h3 className={`${SITE_H3} pb-1 pt-5 lg:pb-5`}>{module.title}</h3>
            <ol>
              {module.lessons.map((lesson) => (
                <li
                  key={lesson.id}
                  className="border-t border-hairline first:border-t-0"
                >
                  <Link
                    href={lesson.href}
                    prefetch={false}
                    className={`${SITE_ROW} grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-1 py-4 sm:py-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_4.5rem]`}
                  >
                    <span className={COURSE_ROW_TITLE}>
                      {lesson.title}
                    </span>
                    {lesson.task ? (
                      <span className="col-start-1 row-start-2 text-[1.0625rem] leading-snug text-muted-foreground lg:col-start-2 lg:row-start-1">
                        {lesson.task}
                      </span>
                    ) : null}
                    <span className="col-start-2 row-start-1 whitespace-nowrap text-right text-[1.0625rem] text-muted-foreground lg:col-start-3">
                      {lesson.minutes}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
      {children ? (
        <div className="mt-6 max-w-[62ch] text-lg leading-relaxed lg:ml-auto lg:w-[calc((100%-3rem)*0.706)] lg:max-w-none [&>p]:max-w-[62ch]">
          {children}
        </div>
      ) : null}
    </section>
  );
}

/** The follow-on course, as the last line of the plan. */
export function CourseNextLink({
  href,
  children,
}: {
  readonly href: string;
  readonly children: ReactNode;
}): JSX.Element {
  return (
    <Link href={href} prefetch={false} className={`${SITE_LINK} mt-2`}>
      {children}
    </Link>
  );
}

/** Legal basis, scope of the record, access: open on the page, in two columns. */
export function CourseNotes({
  title,
  children,
}: {
  readonly title: string;
  readonly children: ReactNode;
}): JSX.Element {
  return (
    <section
      className={`${SITE_CONTAINER} pt-16 lg:pt-28`}
      data-course-notes
    >
      <h2 className={SITE_H2}>{title}</h2>
      <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-2">
        {children}
      </div>
    </section>
  );
}

export function CourseNote({
  title,
  children,
}: {
  readonly title: string;
  readonly children: ReactNode;
}): JSX.Element {
  return (
    <div className="min-w-0 max-w-[65ch]">
      <h3 className={SITE_H3}>{title}</h3>
      <div className="mt-3 space-y-4 text-[1.0625rem] leading-relaxed text-pretty">
        {children}
      </div>
    </div>
  );
}

export interface CourseExcerpt<Props> {
  /** The lesson's place in the course, counted from 1. */
  readonly position: number;
  readonly exercise: Omit<LessonExercise, "props"> & { readonly props: Props };
}

/**
 * A lesson's real exercise, so a page can show a piece of the course instead
 * of describing it. Null when the lesson changed its exercise kind: the page
 * then leaves the excerpt out rather than showing something else.
 */
export function courseExcerpt<Props>(
  lessons: readonly BaseLesson[],
  lessonId: string,
  kind: LessonExercise["kind"],
): CourseExcerpt<Props> | null {
  const index = lessons.findIndex((lesson) => lesson.id === lessonId);
  const exercise = lessons[index]?.exercise;
  if (!exercise || exercise.kind !== kind) return null;
  return {
    position: index + 1,
    exercise: { ...exercise, props: exercise.props as unknown as Props },
  };
}

/** The numbers of the final quiz, as the course config has them. */
export function finalQuizFacts(config: CourseConfig): {
  readonly questions: number;
  readonly minutes: number;
  readonly percent: number;
} {
  return {
    questions: config.workshopQuizQuestionCount,
    minutes: config.workshopQuizTimeLimitMinutes,
    percent: Math.round(config.workshopQuizPassThreshold * 100),
  };
}
