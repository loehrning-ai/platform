import Link from "next/link";
import { SITE_H3, SITE_LINK } from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type { CourseAccess } from "@/features/courses/catalog/access";
import type {
  CatalogCourse,
  CourseLevel,
  ImportedCourse,
} from "@/features/courses/catalog/catalog";
import { COURSE_GALLERY_COPY } from "@/features/courses/catalog/course-gallery-copy";
import { coursePromise } from "@/features/courses/catalog/course-hub-copy";
import { demosForCourse } from "@/features/workshops/catalog/demos";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { CoursePicture } from "./course-thumb";

/**
 * One course in the list on /kurse. The atlas owns progress and access and
 * hands each row the resolved facts.
 */

export interface CourseStat {
  readonly completed: number;
  readonly certified: boolean;
  readonly started: boolean;
  readonly resumeHref: string;
}

export type Course = CatalogCourse | ImportedCourse;

/** The atlas copy a row reads. `ATLAS_COPY[locale]` satisfies it. */
export interface CourseRowCopy {
  readonly start: string;
  readonly continue: string;
  readonly viewRecord: string;
  readonly overview: string;
  readonly completed: string;
  readonly started: string;
  readonly levels: Readonly<Record<CourseLevel, string>>;
  readonly access: Readonly<Record<CourseAccess, string>>;
  readonly demos: (count: number) => string;
}

/** Picture and text of a wide row; the group's head stands on the same lines. */
const WIDE_COLUMNS =
  "sm:grid-cols-[15rem_minmax(0,1fr)] sm:gap-x-7 lg:grid-cols-[21rem_minmax(0,1fr)] lg:gap-x-10 xl:grid-cols-[29rem_minmax(0,1fr)]";

/** The group's head over these rows: on a tablet its title needs the width. */
export const WIDE_HEAD_COLUMNS =
  "lg:grid-cols-[21rem_minmax(0,1fr)] lg:gap-x-10 xl:grid-cols-[29rem_minmax(0,1fr)]";

export function isLiveCourse(course: Course): course is CatalogCourse {
  return course.nativeStatus === "live";
}

export function defaultStat(course: CatalogCourse): CourseStat {
  return {
    completed: 0,
    certified: false,
    started: false,
    resumeHref: course.startHref,
  };
}

/**
 * Where the course's action leads. An unavailable course opens its public
 * overview; its reader needs an account that this deployment cannot give.
 */
export function courseAction(
  course: CatalogCourse,
  stat: CourseStat,
  locale: Locale,
  copy: CourseRowCopy,
  access: CourseAccess,
): { readonly href: string; readonly label: string } {
  if (access === "unavailable") {
    return { href: localizeHref(course.href, locale), label: copy.overview };
  }
  return {
    href: localizeHref(
      stat.certified || stat.started ? stat.resumeHref : course.startHref,
      locale,
    ),
    label: stat.certified
      ? copy.viewRecord
      : stat.started
        ? copy.continue
        : copy.start,
  };
}

/** The catalogue's "ca. 45 Min." as "Etwa 45 Minuten", in words. */
function durationInWords(label: string, locale: Locale): string {
  const words =
    locale === "en"
      ? label
          .replace(/\bmin\b/, "minutes")
          .replace(/\bhrs\b/, "hours")
          .replace(/\bhr\b/, "hour")
      : label
          .replace(/^ca\.\s*/, "etwa ")
          .replace(/\bMin\./, "Minuten")
          .replace(/\b1 Std\./, "1 Stunde")
          .replace(/\bStd\./, "Stunden");
  // The number and its unit stay on one line.
  return (words.charAt(0).toUpperCase() + words.slice(1)).replace(
    /(\d) /,
    "$1\u00a0",
  );
}

/** Length and level as one phrase: "Etwa 45 Minuten, für den Einstieg". */
export function courseFacts(
  course: Course,
  locale: Locale,
  copy: CourseRowCopy,
): string {
  return `${durationInWords(course.duration, locale)}, ${copy.levels[course.level]}`;
}

/**
 * Picture, title, one sentence, length and level, and the action. The title
 * link covers the whole entry and opens the course page; the action and the
 * demos sit above it and keep their own targets. On a phone every entry is a
 * row, with title and facts beside the picture and the sentence below them.
 * From sm a course with a drawn wide cover stays a row (`wide`), and a
 * course with an upright poster hangs beside the others (`poster`).
 */
export function CourseLedgerRow({
  course,
  stat,
  locale,
  copy,
  access,
  accessInGroupHead,
  layout,
}: {
  readonly course: Course;
  readonly stat?: CourseStat;
  readonly locale: Locale;
  readonly copy: CourseRowCopy;
  readonly access: CourseAccess;
  /** The group's head already says it for all of its courses. */
  readonly accessInGroupHead: boolean;
  readonly layout: "wide" | "poster";
}) {
  const wide = layout === "wide";
  const galleryCopy = COURSE_GALLERY_COPY[locale];
  const live = isLiveCourse(course);
  const liveStat = live ? (stat ?? defaultStat(course)) : null;
  const action =
    live && liveStat
      ? courseAction(course, liveStat, locale, copy, access)
      : null;
  // Most courses have no demo, and those rows simply leave the link out.
  const courseDemos = live ? demosForCourse(course.slug) : [];
  const firstDemo = courseDemos[0];
  const progress = liveStat?.certified
    ? copy.completed
    : liveStat?.started
      ? copy.started
      : null;

  return (
    <li
      className={cx(
        "group relative focus-within:z-10 max-sm:grid max-sm:grid-cols-[6.5rem_minmax(0,1fr)] max-sm:grid-rows-[auto_1fr] max-sm:gap-x-4 max-sm:border-t max-sm:border-foreground max-sm:pb-2 max-sm:pt-5",
        wide
          ? cx("border-foreground sm:grid sm:border-t", WIDE_COLUMNS)
          : "sm:flex sm:flex-col",
      )}
      data-course-slug={course.slug}
      data-course-level={course.level}
      data-course-access={access}
      data-course-status={
        !live
          ? "external"
          : liveStat?.certified
            ? "complete"
            : liveStat?.started
              ? "started"
              : "open"
      }
    >
      <CoursePicture
        slug={course.slug}
        sizes="(min-width: 640px) 30rem, 15rem"
        className={cx(
          "max-sm:row-span-2 max-sm:aspect-square",
          wide ? "sm:min-h-48 xl:min-h-[12.6875rem]" : "sm:aspect-[4/5]",
        )}
      />
      <div
        className={cx(
          "min-w-0 max-sm:contents",
          wide
            ? "sm:py-5 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-10"
            : "sm:flex sm:grow sm:flex-col sm:pt-5",
        )}
      >
        <div className="min-w-0 max-sm:contents">
          <h3
            className={cx(
              SITE_H3,
              "text-balance max-sm:col-start-2",
              wide && "lg:text-[1.75rem]",
            )}
          >
            <Link
              href={localizeHref(course.href, locale)}
              className="outline-none after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4 focus-visible:after:outline-3 focus-visible:after:outline-solid focus-visible:after:outline-offset-4 focus-visible:after:outline-foreground"
            >
              {course.title}
            </Link>
          </h3>
          <p className="mt-2 max-w-[48ch] text-[1.0625rem] leading-relaxed text-pretty max-sm:col-span-2 max-sm:row-start-3 max-sm:mt-3">
            {coursePromise(course.slug, locale) ?? course.tagline}
          </p>
          <p
            data-course-facts
            className="mt-2 text-balance text-[1.0625rem] leading-relaxed text-muted-foreground max-sm:col-start-2 max-sm:row-start-2 max-sm:mt-1"
          >
            {courseFacts(course, locale, copy)}
            {accessInGroupHead ? null : (
              <span data-course-access-label>. {copy.access[access]}</span>
            )}
          </p>
          {progress ? (
            <p className="mt-1 font-bold max-sm:col-span-2">{progress}</p>
          ) : null}
        </div>
        <div
          className={cx(
            "mt-1 flex flex-wrap gap-x-6 max-sm:col-span-2",
            wide
              ? "lg:-mt-2 lg:flex-col lg:items-end"
              : // From lg to xl two links stack, so they follow the text there.
                "sm:mt-auto sm:pt-1 lg:max-xl:mt-0",
          )}
        >
          {action ? (
            <Link
              href={action.href}
              prefetch={false}
              data-course-action
              className={cx(SITE_LINK, "relative z-10")}
            >
              {action.label}
              <span className="sr-only">: {course.title}</span>
            </Link>
          ) : course.launchHref ? (
            <a
              href={course.launchHref}
              target="_blank"
              rel="noopener noreferrer"
              data-course-action
              className={cx(SITE_LINK, "relative z-10")}
            >
              {galleryCopy.openCourse}
              <span className="sr-only">
                : {course.title}, {galleryCopy.externalNewTab}
              </span>
            </a>
          ) : null}
          {firstDemo ? (
            <Link
              href={localizeHref(
                `/demos/${firstDemo.slug}?source=gallery`,
                locale,
              )}
              prefetch={false}
              className="relative z-10 inline-flex min-h-11 items-center underline decoration-1 underline-offset-[5px] outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              {copy.demos(courseDemos.length)}
            </Link>
          ) : null}
        </div>
      </div>
    </li>
  );
}
