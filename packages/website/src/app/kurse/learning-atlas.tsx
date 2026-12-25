"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  SITE_BUTTON,
  SITE_CONTAINER,
  SITE_H2,
  SITE_H3,
  SITE_LINK,
} from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import type {
  CourseAccess,
  CourseAccessBySlug,
} from "@/features/courses/catalog/access";
import {
  ALL_COURSE_CATALOG,
  type CatalogCourse,
} from "@/features/courses/catalog/catalog";
import { localizeCatalog } from "@/features/courses/catalog/catalog-copy";
import { coursePromise } from "@/features/courses/catalog/course-hub-copy";
import {
  GOAL_IDS,
  LEARNING_GOALS,
  type GoalId,
  type LearningGoal,
} from "@/features/courses/catalog/goals";
import {
  hasCourseStarted,
  resolveCourseResumeHref,
} from "@/features/courses/catalog/resume";
import { courseGroupFor, courseSections } from "@/features/courses/catalog/tracks";
import {
  getCompletedLessonsCount,
  isCertificateEligible,
  subscribe,
} from "@/features/courses/progress/lib/store";
import type { UnifiedProgress } from "@/features/courses/progress/lib/types";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { notifyUrlStateChanged } from "@/lib/navigation/url-state";
import {
  CourseLedgerRow,
  courseAction,
  courseFacts,
  defaultStat,
  isLiveCourse,
  type Course,
  type CourseRowCopy,
  type CourseStat,
  WIDE_HEAD_COLUMNS,
} from "./course-ledger-row";
import { CoursePicture } from "./course-thumb";
import "@/components/site/bands.css";

const LIVE_COURSES = ALL_COURSE_CATALOG.filter(isLiveCourse);

const ATLAS_COPY = {
  de: {
    heading: "Was trifft auf dich zu?",
    goalLabel: "Lernziel auswählen",
    goals: LEARNING_GOALS.de,
    nextStart: "Dann fang hiermit an",
    nextContinue: "Dann mach hier weiter",
    nextDone: "Diese Kurse hast du alle abgeschlossen",
    nextOpen: "Ohne Konto kannst du hiermit anfangen",
    nextUnavailable: "Dann passt dieser Kurs",
    openWorkshop: "Workshop öffnen",
    pathLabel: "Diese Kurse passen zu deiner Auswahl, in dieser Reihenfolge:",
    allCourses: "Alle Kurse",
    groupIntro: {
      spine: "Vier kurze Kurse, am besten in dieser Reihenfolge.",
      deeper:
        "Vier Kurse mit Simulationen und Übungen zu Daten und KI-Betrieb.",
    },
    groupAccess: {
      open: "Du brauchst dafür kein Konto.",
      "account-required":
        "Du brauchst dafür ein kostenloses Konto, damit dein Fortschritt bleibt.",
      unavailable:
        "Sie brauchen ein Konto, und die Anmeldung ist hier nicht verfügbar. Die Kursseiten kannst du trotzdem ansehen.",
    },
    source: {
      before: "Der Quellcode dieser Kurse liegt ",
      link: (commit: string) => `auf GitHub (Stand ${commit})`,
      between: " und steht unter der ",
      license: "MIT-Lizenz",
      after: ".",
    },
    start: "Kurs starten",
    continue: "Weiterlernen",
    viewRecord: "Abschluss ansehen",
    overview: "Kurs ansehen",
    completed: "Abgeschlossen",
    started: "Begonnen",
    levels: {
      einstieg: "für den Einstieg",
      mittel: "mittleres Niveau",
      fortg: "für Fortgeschrittene",
    },
    access: {
      open: "Du brauchst kein Konto.",
      "account-required": "Du brauchst dafür ein kostenloses Konto.",
      unavailable:
        "Der Kurs braucht ein Konto, und die Anmeldung ist hier nicht verfügbar.",
    },
    demos: (count: number) =>
      count > 1 ? `${count} Demos ansehen` : "Demo ansehen",
  },
  en: {
    heading: "What describes you best?",
    goalLabel: "Choose a learning goal",
    goals: LEARNING_GOALS.en,
    nextStart: "Then start with this one",
    nextContinue: "Then carry on here",
    nextDone: "You have completed all of these courses",
    nextOpen: "You can start here without an account",
    nextUnavailable: "Then this course fits",
    openWorkshop: "Open the workshop",
    pathLabel: "These courses fit your choice, in this order:",
    allCourses: "All courses",
    groupIntro: {
      spine: "Four short courses, best taken in this order.",
      deeper:
        "Four courses with simulations and exercises on data and AI operations.",
    },
    groupAccess: {
      open: "You don't need an account.",
      "account-required":
        "You need a free account, so that your progress is kept.",
      unavailable:
        "They need an account, and sign-in isn't available here. You can still look at the course pages.",
    },
    source: {
      before: "The source code of these courses is ",
      link: (commit: string) => `on GitHub (commit ${commit})`,
      between: " under the ",
      license: "MIT licence",
      after: ".",
    },
    start: "Start course",
    continue: "Continue",
    viewRecord: "View completion",
    overview: "View course",
    completed: "Completed",
    started: "Started",
    levels: {
      einstieg: "for beginners",
      mittel: "intermediate",
      fortg: "advanced",
    },
    access: {
      open: "You don't need an account.",
      "account-required": "You need a free account for it.",
      unavailable:
        "The course needs an account, and sign-in isn't available here.",
    },
    demos: (count: number) =>
      count > 1 ? `Try ${count} demos` : "Try the demo",
  },
} as const satisfies Readonly<
  Record<
    Locale,
    CourseRowCopy & {
      readonly goals: readonly LearningGoal[];
      readonly groupAccess: Readonly<Record<CourseAccess, string>>;
      readonly [key: string]: unknown;
    }
  >
>;

/** Something to begin without an account, for a path that has no open course. */
export interface OpenStart {
  readonly href: string;
  readonly title: string;
  readonly text: string;
  readonly facts: string;
}

function isGoalId(value: string | null): value is GoalId {
  return value !== null && GOAL_IDS.includes(value as GoalId);
}

function readStat(
  course: CatalogCourse,
  progress?: UnifiedProgress,
): CourseStat {
  const completed = getCompletedLessonsCount(course.slug);
  return {
    completed,
    certified: isCertificateEligible(course.slug),
    started: completed > 0 || hasCourseStarted(progress, course.slug),
    resumeHref: resolveCourseResumeHref(progress, course.slug),
  };
}

/**
 * The course finder: four statements to choose from, the one course that fits
 * and its path beside them, then all eight courses as a list. `intro` holds
 * the page's title and stands in the same band as the choice.
 */
export function LearningAtlas({
  locale = "de",
  access,
  openStart,
  intro,
  help,
}: {
  readonly locale?: Locale;
  readonly access: CourseAccessBySlug;
  /** Offered when no course of the chosen path can be started here. */
  readonly openStart?: OpenStart;
  readonly intro?: ReactNode;
  /** For a visitor who cannot answer the question: the way to the KI-Check. */
  readonly help?: ReactNode;
}) {
  const copy = ATLAS_COPY[locale];
  const sections = courseSections(locale);
  const courses = localizeCatalog(ALL_COURSE_CATALOG, locale);
  const accessOf = (course: Course): CourseAccess =>
    access[course.slug] ?? "unavailable";
  const [goalId, setGoalId] = useState<GoalId>("start");
  const [stats, setStats] = useState<Record<string, CourseStat>>({});

  useEffect(() => {
    const requestedGoal = new URL(window.location.href).searchParams.get(
      "goal",
    );
    if (isGoalId(requestedGoal)) setGoalId(requestedGoal);

    return subscribe((progress) => {
      const next: Record<string, CourseStat> = {};
      for (const course of LIVE_COURSES) {
        next[course.slug] = readStat(course, progress);
      }
      setStats(next);
    });
  }, []); // The catalog is static for the lifetime of this route.

  const goal: LearningGoal =
    copy.goals.find((candidate) => candidate.id === goalId) ?? copy.goals[0];
  const pathCourses = goal.courseSlugs.flatMap((slug) => {
    const course = courses.find((candidate) => candidate.slug === slug);
    return course && isLiveCourse(course) ? [course] : [];
  });
  const nextCourse =
    pathCourses.find((course) => !(stats[course.slug]?.certified ?? false)) ??
    pathCourses.at(-1);
  // A finished path has nothing left to start.
  const nextUnavailable =
    nextCourse !== undefined &&
    accessOf(nextCourse) === "unavailable" &&
    !(stats[nextCourse.slug]?.certified ?? false);

  const statOf = (course: CatalogCourse): CourseStat =>
    stats[course.slug] ?? defaultStat(course);
  const actionOf = (course: CatalogCourse) =>
    courseAction(course, statOf(course), locale, copy, accessOf(course));
  const nextAction = nextCourse ? actionOf(nextCourse) : null;
  const nextLead = (course: CatalogCourse): string => {
    if (statOf(course).certified) return copy.nextDone;
    if (accessOf(course) === "unavailable") return copy.nextUnavailable;
    return statOf(course).started ? copy.nextContinue : copy.nextStart;
  };

  // The path keeps naming its own course, and the page says that it cannot be
  // started. What it offers instead fits the same goal: an open course of the
  // same path, or the open start handed in. Never a course for someone else.
  const openCourse = nextUnavailable
    ? pathCourses.find(
        (course) => accessOf(course) === "open" && !statOf(course).certified,
      )
    : undefined;
  const openAction = openCourse ? actionOf(openCourse) : null;
  const offer: (OpenStart & { readonly label: string }) | undefined =
    openCourse && openAction
      ? {
          href: openAction.href,
          label: openAction.label,
          title: openCourse.title,
          text: coursePromise(openCourse.slug, locale) ?? openCourse.tagline,
          facts: `${courseFacts(openCourse, locale, copy)}.`,
        }
      : nextUnavailable && openStart
        ? { ...openStart, label: copy.openWorkshop }
        : undefined;

  // The data goal's path runs from the fundamentals to the advanced courses.
  const deeperOrder =
    copy.goals.find((candidate) => candidate.id === "data")?.courseSlugs ?? [];
  const groups = [
    {
      id: "lernpfad",
      title: sections.spine.title,
      intro: copy.groupIntro.spine,
      layout: "wide",
      courses: courses.filter(
        (course) => courseGroupFor(course.slug) !== "deeper",
      ),
    },
    {
      id: "tiefer-gehen",
      title: sections.deeper.title,
      intro: copy.groupIntro.deeper,
      layout: "poster",
      courses: courses
        .filter((course) => courseGroupFor(course.slug) === "deeper")
        .sort(
          (a, b) => deeperOrder.indexOf(a.slug) - deeperOrder.indexOf(b.slug),
        ),
    },
  ] as const;

  function selectGoal(nextGoal: GoalId) {
    setGoalId(nextGoal);
    const url = new URL(window.location.href);
    url.searchParams.set("goal", nextGoal);
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
    notifyUrlStateChanged();
  }

  return (
    <div data-testid="learning-atlas">
      <div data-band="sky">
        <div
          className={cx(
            SITE_CONTAINER,
            "grid gap-x-16 gap-y-9 pb-12 pt-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:pb-20 lg:pt-16",
          )}
        >
          <div className="min-w-0">
            {intro}
            <section
              aria-labelledby="learning-atlas-heading"
              className="mt-8 lg:mt-10"
            >
              <h2 id="learning-atlas-heading" className={SITE_H3}>
                {copy.heading}
              </h2>
              {/* Four toggle buttons, one of them pressed. The filled ring and
                  the bold label carry the state, not a colour. */}
              <div
                role="group"
                aria-label={copy.goalLabel}
                className="mt-3 max-w-[34rem] border-b border-[var(--day-line)]"
              >
                {copy.goals.map((candidate) => {
                  const selected = candidate.id === goal.id;
                  return (
                    <button
                      key={candidate.id}
                      type="button"
                      aria-pressed={selected}
                      aria-controls="selected-learning-path"
                      onClick={() => selectGoal(candidate.id)}
                      data-learning-goal={candidate.id}
                      className={cx(
                        "group flex min-h-12 w-full cursor-pointer items-center gap-3 border-t border-[var(--day-line)] py-2 text-left text-lg outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-[var(--day-ink)]",
                        selected && "font-bold",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-[var(--day-ink)]"
                      >
                        {selected ? (
                          <span className="size-2.5 rounded-full bg-[var(--day-ink)]" />
                        ) : null}
                      </span>
                      <span className="group-hover:underline group-hover:underline-offset-4">
                        {candidate.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              {help}
            </section>
          </div>

          <div id="selected-learning-path" className="min-w-0 scroll-mt-24">
            {nextCourse && nextAction ? (
              <div
                aria-live="polite"
                aria-atomic="true"
                data-testid="next-proof"
                className="flex flex-col"
              >
                <CoursePicture
                  slug={nextCourse.slug}
                  eager
                  sizes="(min-width: 1024px) 50rem, 58rem"
                  className={cx(
                    "aspect-[16/9] max-lg:order-last max-lg:mt-7 lg:mb-6",
                    offer ? "lg:aspect-[21/9]" : "lg:aspect-[3/2]",
                  )}
                />
                <p className="text-lg">{nextLead(nextCourse)}</p>
                <h3 className={cx(SITE_H2, "mt-1")}>{nextCourse.title}</h3>
                <p className="mt-3 max-w-[52ch] text-lg leading-relaxed text-pretty">
                  {coursePromise(nextCourse.slug, locale) ?? nextCourse.tagline}
                </p>
                <p className="mt-2 max-w-[60ch] text-[1.0625rem] leading-relaxed text-[var(--day-soft)] text-pretty">
                  {courseFacts(nextCourse, locale, copy)}.{" "}
                  {copy.access[accessOf(nextCourse)]}
                </p>
                <p className={offer ? "mt-1" : "mt-5"}>
                  <Link
                    href={nextAction.href}
                    prefetch={false}
                    className={offer ? SITE_LINK : SITE_BUTTON}
                  >
                    {nextAction.label}
                    <span className="sr-only">: {nextCourse.title}</span>
                  </Link>
                </p>
                {offer ? (
                  <div className="mt-5 border-t border-[var(--day-line)] pt-5">
                    <p className="text-lg">{copy.nextOpen}</p>
                    <h4 className={cx(SITE_H3, "mt-1 text-balance")}>
                      {offer.title}
                    </h4>
                    <p className="mt-2 max-w-[52ch] text-[1.0625rem] leading-relaxed text-pretty">
                      {offer.text}
                    </p>
                    <p className="mt-2 text-[1.0625rem] leading-relaxed text-[var(--day-soft)]">
                      {offer.facts}
                    </p>
                    <p className="mt-5">
                      <Link
                        href={offer.href}
                        prefetch={false}
                        data-open-course-alternative
                        className={SITE_BUTTON}
                      >
                        {offer.label}
                        <span className="sr-only">: {offer.title}</span>
                      </Link>
                    </p>
                  </div>
                ) : null}
              </div>
            ) : null}
            <div
              data-testid="selected-path-sequence"
              className="mt-6 text-[1.0625rem] leading-relaxed"
            >
              <p>{copy.pathLabel}</p>
              <ol data-learning-path className="flex flex-wrap gap-x-[0.3em]">
                {pathCourses.map((course, index) => {
                  const stat = statOf(course);
                  return (
                    <li
                      key={course.slug}
                      data-state={
                        stat.certified
                          ? "past"
                          : nextCourse?.slug === course.slug
                            ? "current"
                            : "future"
                      }
                    >
                      <Link
                        href={localizeHref(course.href, locale)}
                        aria-current={
                          nextCourse?.slug === course.slug
                            ? "step"
                            : undefined
                        }
                        className="underline decoration-1 underline-offset-4 hover:decoration-[3px]"
                      >
                        {course.title}
                      </Link>
                      {stat.certified
                        ? ` (${copy.completed.toLowerCase()})`
                        : null}
                      {index < pathCourses.length - 1 ? "," : "."}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>

      <section
        aria-label={copy.allCourses}
        className={cx(SITE_CONTAINER, "space-y-16 pt-14 lg:space-y-24 lg:pt-24")}
      >
        {groups.map((group) => {
          const groupAccess = sharedAccess(group.courses, accessOf);
          const source = sharedSource(group.courses);
          return (
            <section
              key={group.id}
              id={group.id}
              aria-labelledby={`${group.id}-heading`}
              className="scroll-mt-24"
            >
              <div
                className={cx(
                  "grid gap-y-3 pb-8 lg:pb-10",
                  group.layout === "wide"
                    ? WIDE_HEAD_COLUMNS
                    : "sm:gap-x-7 lg:grid-cols-2 lg:gap-x-8",
                )}
              >
                <h2 id={`${group.id}-heading`} className={SITE_H2}>
                  {group.title}
                </h2>
                <p className="max-w-[58ch] text-lg leading-relaxed text-pretty lg:pt-2">
                  {group.intro}{" "}
                  {groupAccess ? (
                    <span data-group-access>
                      {copy.groupAccess[groupAccess]}
                    </span>
                  ) : null}
                </p>
              </div>
              <ol
                className={
                  group.layout === "wide"
                    ? "border-b border-foreground"
                    : "max-sm:border-b max-sm:border-foreground sm:grid sm:grid-cols-2 sm:gap-x-7 sm:gap-y-12 lg:grid-cols-4 lg:gap-x-8"
                }
              >
                {group.courses.map((course) => (
                  <CourseLedgerRow
                    key={course.slug}
                    course={course}
                    stat={stats[course.slug]}
                    locale={locale}
                    copy={copy}
                    access={accessOf(course)}
                    accessInGroupHead={groupAccess !== null}
                    layout={group.layout}
                  />
                ))}
              </ol>
              {source ? (
                <p
                  data-group-source
                  className="mt-4 text-base leading-relaxed text-muted-foreground sm:mt-9"
                >
                  {copy.source.before}
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4"
                  >
                    {copy.source.link(source.commit)}
                  </a>
                  {copy.source.between}
                  <a href={source.licenseHref} className="underline underline-offset-4">
                    {copy.source.license}
                  </a>
                  {copy.source.after}
                </p>
              ) : null}
            </section>
          );
        })}
      </section>
    </div>
  );
}

/** The access every course of a group shares, so the group says it once. */
function sharedAccess(
  courses: readonly Course[],
  accessOf: (course: Course) => CourseAccess,
): CourseAccess | null {
  const first = courses[0];
  if (!first) return null;
  const state = accessOf(first);
  return courses.every((course) => accessOf(course) === state) ? state : null;
}

/**
 * The repository, the pinned commit and the repository's own licence that the
 * courses of a group come from, for the group's one source line. Null when a
 * course has no source or another one.
 */
function sharedSource(courses: readonly Course[]): {
  readonly href: string;
  readonly commit: string;
  readonly licenseHref: string;
} | null {
  // "https://github.com/<owner>/<repository>/tree/<commit>/<folder>"
  const root = (course: Course | undefined) =>
    course?.sourceHref?.split("/").slice(0, 7).join("/");
  const first = courses[0];
  const href = root(first);
  const licenseHref = courses.find(
    (course) => course.sourceLicensePath === "LICENSE",
  )?.licenseHref;
  if (!href || !first?.sourceCommit || !licenseHref) return null;
  if (!courses.every((course) => root(course) === href)) return null;
  return { href, commit: first.sourceCommit.slice(0, 7), licenseHref };
}
