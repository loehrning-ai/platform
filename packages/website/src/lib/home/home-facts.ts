import { COURSE_CATALOG, type CatalogCourse } from "@/lib/courses/catalog";
import { courseGroupFor } from "@/lib/courses/tracks";
import { getDemosForLocale } from "@/lib/demos";
import type { Locale } from "@/lib/i18n/locale";

/**
 * Every number the homepage prints comes from here, so the page can never
 * drift from the registries (catalog, demos). Pure and synchronous: safe in
 * server components and in tests.
 */

/** The four ordered foundation courses, in catalog order. */
export const SPINE_COURSES: readonly CatalogCourse[] = COURSE_CATALOG.filter(
  (course) => courseGroupFor(course.slug) === "spine",
);

export const SPINE_COURSE_COUNT = SPINE_COURSES.length;

export const SPINE_LESSON_COUNT = SPINE_COURSES.reduce(
  (sum, course) => sum + course.totalLessons,
  0,
);

export const SPINE_MINUTES = SPINE_COURSES.reduce(
  (sum, course) => sum + course.durationMinutes,
  0,
);

/** The number of hands-on examples (demos) available in a locale. */
export function demoCount(locale: Locale): number {
  return getDemosForLocale(locale).length;
}

/**
 * Total learning time in hours, rounded to the nearest half hour and
 * formatted for the locale ("3,5" in German, "3.5" in English, "4" when
 * whole). Rounded on purpose: the copy says "ca.".
 */
export function formatHours(minutes: number, locale: Locale): string {
  const halfHours = Math.round(minutes / 30) / 2;
  const text = Number.isInteger(halfHours)
    ? String(halfHours)
    : halfHours.toFixed(1);
  return locale === "de" ? text.replace(".", ",") : text;
}

export interface HomeFacts {
  readonly courses: number;
  readonly lessons: number;
  readonly demos: number;
  readonly hours: string;
}

export function homeFacts(locale: Locale): HomeFacts {
  return {
    courses: SPINE_COURSE_COUNT,
    lessons: SPINE_LESSON_COUNT,
    demos: demoCount(locale),
    hours: formatHours(SPINE_MINUTES, locale),
  };
}

const NUMBER_WORDS: Readonly<Record<Locale, readonly string[]>> = {
  de: [
    "null",
    "ein",
    "zwei",
    "drei",
    "vier",
    "fünf",
    "sechs",
    "sieben",
    "acht",
    "neun",
    "zehn",
    "elf",
    "zwölf",
  ],
  en: [
    "zero",
    "one",
    "two",
    "three",
    "four",
    "five",
    "six",
    "seven",
    "eight",
    "nine",
    "ten",
    "eleven",
    "twelve",
  ],
};

/**
 * A count as a word for running copy ("Vier Kurse", "sieben Beispiele"),
 * falling back to digits above twelve. "Ein" is for the German adjective
 * form only; callers pass counts above one.
 */
export function countWord(count: number, locale: Locale): string {
  return NUMBER_WORDS[locale][count] ?? String(count);
}
