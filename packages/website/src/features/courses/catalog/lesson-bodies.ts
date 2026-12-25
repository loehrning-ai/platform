import { getAllLessons } from "@/features/courses/core/data";
import type { CourseSlug } from "@/features/courses/core/types";
import { SUPPORTED_LOCALES } from "@/lib/i18n/locale";
import { COURSE_CATALOG } from "./catalog";

/**
 * Courses whose lesson bodies live in the shared engine, resolved once by
 * asking the engine itself rather than by keeping a second list that could go
 * stale. Technical courses render from their own lesson modules and stay
 * reader-only for a learner's own AI program.
 */
let lessonBodyCourses: ReadonlySet<CourseSlug> | null = null;

export function coursesWithLessonBodies(): ReadonlySet<CourseSlug> {
  if (lessonBodyCourses) return lessonBodyCourses;
  const resolved = new Set<CourseSlug>();
  for (const course of COURSE_CATALOG) {
    const everyLocaleLoads = SUPPORTED_LOCALES.every((locale) => {
      try {
        return getAllLessons(course.slug, locale).length > 0;
      } catch {
        return false;
      }
    });
    if (everyLocaleLoads) resolved.add(course.slug);
  }
  lessonBodyCourses = resolved;
  return resolved;
}

export function hasLessonBodies(slug: CourseSlug): boolean {
  return coursesWithLessonBodies().has(slug);
}
