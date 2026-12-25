import type { JSX, ReactNode } from "react";
import Link from "next/link";
import {
  SITE_CONTAINER,
  SITE_H1,
  SITE_H2,
  SITE_H3,
  SITE_LEAD,
  SITE_LINK,
  SITE_ROW,
} from "@/components/site/classes";
import type { SiteBand } from "@/components/site/page-head";
import { getCatalogCourse } from "@/features/courses/catalog/catalog";
import type { TechnicalCourseSlug } from "@/features/courses/technical/routes";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { CourseStart } from "./course-landing-sections";
import {
  TechnicalCourseProgressBar,
  TechnicalCourseResume,
  TechnicalCourseRowStatus,
  type TechnicalCourseUnit,
} from "./technical-course-progress";
import "@/components/site/bands.css";
import "./technical-course-landing.css";

/**
 * The parts the four technical course pages share: the head with the one main
 * action, one of the course's own interactive drawings, the list of chapters
 * and the source line. Each page brings its texts, its drawing and its colour.
 */

const COPY: Readonly<
  Record<
    Locale,
    {
      readonly start: string;
      readonly minutes: (count: number) => string;
      readonly savedHere: string;
      readonly openSource: string;
      readonly source: string;
      readonly commit: (commit: string) => string;
      readonly license: string;
      readonly allCourses: string;
    }
  >
> = {
  de: {
    start: "Kurs starten",
    minutes: (count) => `${count} Min.`,
    savedHere: "Dein Lernstand bleibt in diesem Browser gespeichert.",
    openSource: "Der Kurs ist Open Source.",
    source: "Quelltext auf GitHub",
    commit: (commit) => `Stand ${commit}`,
    license: "MIT-Lizenz",
    allCourses: "Alle Kurse",
  },
  en: {
    start: "Start the course",
    minutes: (count) => `${count} min`,
    savedHere: "Your progress stays saved in this browser.",
    openSource: "The course is open source.",
    source: "Source code on GitHub",
    commit: (commit) => `Version ${commit}`,
    license: "MIT License",
    allCourses: "All courses",
  },
};

export function TechnicalCourseLanding({
  courseSlug,
  locale,
  children,
}: {
  readonly courseSlug: TechnicalCourseSlug;
  readonly locale: Locale;
  readonly children: ReactNode;
}): JSX.Element {
  return (
    <article
      data-technical-course={courseSlug}
      lang={locale}
      className="pb-12 lg:pb-16"
    >
      {children}
    </article>
  );
}

/** The coloured head: what the course is, what it takes, and the start. */
export function TechnicalCourseHead({
  courseSlug,
  locale,
  band,
  title,
  lead,
  facts,
  startHref,
  units,
  finish,
  progressLabel,
  unitLabel,
}: {
  readonly courseSlug: TechnicalCourseSlug;
  readonly locale: Locale;
  readonly band: SiteBand;
  readonly title: string;
  readonly lead: string;
  /** One sentence with the length, the level, the price and the account. */
  readonly facts: string;
  readonly startHref: string;
  /** Every lesson or chapter that counts, in order, to continue from. */
  readonly units: readonly TechnicalCourseUnit[];
  /** Where a reader goes who has finished every unit. */
  readonly finish: { readonly href: string; readonly label: string };
  readonly progressLabel: string;
  readonly unitLabel: string;
}): JSX.Element {
  return (
    <header data-band={band}>
      <div
        className={`${SITE_CONTAINER} grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-6 pb-12 pt-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:pb-16 lg:pt-16`}
      >
        {/* "Datenplattformen" is wider than the column of a 320px screen. */}
        <h1 className={`${SITE_H1} max-w-[14ch] max-[22rem]:text-[2.25rem]`}>
          {title}
        </h1>
        <div className="min-w-0 lg:pt-3">
          <p className={`${SITE_LEAD} max-w-[52ch]`}>{lead}</p>
          <div className="mt-7">
            <CourseStart
              href={startHref}
              label={COPY[locale].start}
              facts={facts}
              progress={
                <>
                  <TechnicalCourseProgressBar
                    courseSlug={courseSlug}
                    totalLessons={units.length}
                    label={progressLabel}
                    unitLabel={unitLabel}
                  />
                  <TechnicalCourseResume
                    courseSlug={courseSlug}
                    locale={locale}
                    units={units}
                    finish={finish}
                  />
                </>
              }
            />
          </div>
        </div>
      </div>
    </header>
  );
}

/**
 * One of the course's own interactive drawings, ready to use on the page. The
 * component comes from its chapter unchanged; `technical-course-landing.css`
 * gives it the page's type and lines.
 */
export function TechnicalCourseFigure({
  title,
  text,
  source,
  children,
}: {
  readonly title: string;
  readonly text: string;
  /** The chapter the drawing comes from. */
  readonly source: { readonly href: string; readonly label: string };
  readonly children: ReactNode;
}): JSX.Element {
  return (
    <section
      className={`${SITE_CONTAINER} grid gap-x-12 gap-y-8 pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:pt-20`}
    >
      <div className="min-w-0">
        <h2 className={SITE_H3}>{title}</h2>
        <p className="mt-4 max-w-[58ch] text-[1.0625rem] leading-relaxed text-pretty">
          {text}
        </p>
        <Link
          href={source.href}
          prefetch={false}
          className={`${SITE_LINK} mt-2`}
        >
          {source.label}
        </Link>
      </div>
      <div className="min-w-0" data-course-figure>
        {children}
      </div>
    </section>
  );
}

export interface TechnicalCourseRow {
  readonly id: string;
  readonly title: string;
  /** What the reader learns or does there. */
  readonly text: string;
  readonly minutes: number;
  readonly href: string;
  /** The units whose completion marks the row as done. */
  readonly unitIds: readonly string[];
}

export interface TechnicalCourseRowGroup {
  readonly id: string;
  readonly title: string;
  readonly text: string;
  readonly rows: readonly TechnicalCourseRow[];
}

function CourseRows({
  courseSlug,
  locale,
  rows,
  level,
  columns,
}: {
  readonly courseSlug: TechnicalCourseSlug;
  readonly locale: Locale;
  readonly rows: readonly TechnicalCourseRow[];
  readonly level: "h3" | "h4";
  /** The row's columns from lg: title, text, minutes. */
  readonly columns: string;
}): JSX.Element {
  const Title = level;
  return (
    <ol className="min-w-0">
      {rows.map((row) => (
        <li
          key={row.id}
          className="border-t border-hairline first:border-t-0"
        >
          <Link
            href={row.href}
            prefetch={false}
            className={`${SITE_ROW} grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-1 py-4 sm:py-5 lg:gap-x-12 ${columns}`}
          >
            <Title className="min-w-0 break-words font-sans text-lg font-bold leading-snug group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
              {row.title}
            </Title>
            <div className="col-span-2 row-start-2 min-w-0 text-[1.0625rem] leading-snug lg:col-span-1 lg:col-start-2 lg:row-start-1">
              <p className="max-w-[62ch] break-words text-pretty text-muted-foreground">
                {row.text}
              </p>
              <TechnicalCourseRowStatus
                courseSlug={courseSlug}
                locale={locale}
                unitIds={row.unitIds}
              />
            </div>
            <p className="col-start-2 row-start-1 text-right text-[1.0625rem] text-muted-foreground lg:col-start-3">
              {COPY[locale].minutes(row.minutes)}
            </p>
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** Every chapter as a row, in order; a course with parts lists them by part. */
export function TechnicalCourseChapters({
  courseSlug,
  locale,
  id,
  title,
  intro,
  rows,
  groups,
}: {
  readonly courseSlug: TechnicalCourseSlug;
  readonly locale: Locale;
  readonly id: string;
  readonly title: string;
  readonly intro: string;
} & (
  | {
      readonly rows: readonly TechnicalCourseRow[];
      readonly groups?: undefined;
    }
  | {
      readonly rows?: undefined;
      readonly groups: readonly TechnicalCourseRowGroup[];
    }
)): JSX.Element {
  return (
    <section
      id={id}
      className={`${SITE_CONTAINER} scroll-mt-24 pt-16 lg:pt-28`}
    >
      <div className="grid gap-x-12 gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]">
        <h2 className={SITE_H2}>{title}</h2>
        <p className="max-w-[60ch] text-lg leading-relaxed text-muted-foreground lg:pt-2">
          {intro} {COPY[locale].savedHere}
        </p>
      </div>
      <div className="mt-8 border-b border-foreground lg:mt-12">
        {groups ? (
          groups.map((group) => (
            <section
              key={group.id}
              className="grid border-t border-foreground lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-x-12"
            >
              <div className="min-w-0 pb-2 pt-5 lg:pb-5">
                <h3 className={SITE_H3}>{group.title}</h3>
                <p className="mt-2 max-w-[52ch] text-[1.0625rem] leading-relaxed text-pretty text-muted-foreground">
                  {group.text}
                </p>
              </div>
              <CourseRows
                courseSlug={courseSlug}
                locale={locale}
                rows={group.rows}
                level="h4"
                columns="lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_4.5rem]"
              />
            </section>
          ))
        ) : (
          <div className="border-t border-foreground">
            <CourseRows
              courseSlug={courseSlug}
              locale={locale}
              rows={rows}
              level="h3"
              columns="lg:grid-cols-[calc((100%-3rem)/3.4)_minmax(0,1fr)_4.5rem]"
            />
          </div>
        )}
      </div>
    </section>
  );
}

/** The shared final quiz section, in the page's column and type. */
export function TechnicalCourseAssessment({
  children,
}: {
  readonly children: ReactNode;
}): JSX.Element {
  return (
    <div className={`${SITE_CONTAINER} pt-16 lg:pt-28`} data-course-assessment>
      {children}
    </div>
  );
}

const SOURCE_LINK =
  "inline-flex min-h-11 items-center underline decoration-1 underline-offset-[5px] outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground";

/** Repository, version and licence, and the way back to all courses. */
export function TechnicalCourseSource({
  courseSlug,
  locale,
}: {
  readonly courseSlug: TechnicalCourseSlug;
  readonly locale: Locale;
}): JSX.Element | null {
  const course = getCatalogCourse(courseSlug);
  if (!course) return null;
  const copy = COPY[locale];
  return (
    <footer
      className={`${SITE_CONTAINER} flex flex-wrap items-center gap-x-6 pt-12 text-[1.0625rem] text-muted-foreground lg:pt-20`}
    >
      <p className="py-2">{copy.openSource}</p>
      {course.sourceHref ? (
        <a href={course.sourceHref} className={SOURCE_LINK}>
          {copy.source}
        </a>
      ) : null}
      {course.sourceCommitHref && course.sourceCommit ? (
        <a href={course.sourceCommitHref} className={SOURCE_LINK}>
          {copy.commit(course.sourceCommit.slice(0, 7))}
        </a>
      ) : null}
      {course.licenseHref ? (
        <a href={course.licenseHref} className={SOURCE_LINK}>
          {copy.license}
        </a>
      ) : null}
      <Link href={localizeHref("/kurse", locale)} className={SOURCE_LINK}>
        {copy.allCourses}
      </Link>
    </footer>
  );
}

/**
 * The column and section head of the AI-Native glossary, which still uses the
 * earlier landing layout.
 */
export function TechnicalCourseFrame({
  children,
  courseId,
  lang,
}: {
  readonly children: ReactNode;
  readonly courseId: string;
  readonly lang?: string;
}): JSX.Element {
  return (
    <div
      className="@container grid w-full min-w-0 grid-cols-[minmax(1rem,1fr)_minmax(0,72rem)_minmax(1rem,1fr)] overflow-x-clip pb-12 sm:grid-cols-[minmax(1.5rem,1fr)_minmax(0,72rem)_minmax(1.5rem,1fr)] [&>*]:col-start-2"
      data-technical-course={courseId}
      lang={lang}
    >
      {children}
    </div>
  );
}

export function TechnicalCourseSectionHeading({
  eyebrow,
  title,
}: {
  /** A quiet note at the right of the heading; a leading "§" is dropped. */
  readonly eyebrow?: string;
  readonly title: string;
}): JSX.Element {
  const note = eyebrow?.replace(/^§\s*/, "");
  return (
    <div
      className="min-w-0 border-t-2 border-scene-line pt-4"
      data-technical-section-heading
    >
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="min-w-0 max-w-[40ch] break-words text-fluid-h2 font-bold text-foreground text-balance">
          {title}
        </h2>
        {note ? (
          <p className="text-caption text-muted-foreground max-sm:hidden">
            {note}
          </p>
        ) : null}
      </div>
    </div>
  );
}
