import { describe, expect, it } from "vitest";
import { getAllLessons as getAiNativeLessons } from "@/features/courses/ai-native/lib/data";
import { getAllLessons as getOperatorLessons } from "@/features/courses/ai-native-operator/lib/data";
import { getAllLessons as getCoreLessons } from "@/features/courses/core/data";
import { getAllDataInfraLessons } from "@/features/courses/data-infrastructure/lib/data";
import { getAllDefLocalizedChapters } from "@/features/courses/data-engineering-fundamentals/lib/content";
import { getAllDsLocalizedChapters } from "@/features/courses/data-science/lib/content";
import { COURSE_SLUGS } from "@/features/courses/core/types";
import { CANONICAL_LESSON_IDS } from "@/features/courses/catalog/completion";
import { bindLessonMission } from "./lesson-mission-binding";

const LOCALES = ["de", "en"] as const;
const CORE_COURSES = [
  "ki-fuehrerschein",
  "eu-ai-act-kurs",
  "ki-und-gesellschaft",
] as const;

/**
 * Test-only imports deliberately load every body. Production callers pass the
 * already-loaded active lesson projection and never import sibling lessons.
 */
describe("authored lesson-frame content contract", () => {
  it("wraps the shared course probes for every canonical lesson in both reviewed locales", async () => {
    let boundCount = 0;

    for (const locale of LOCALES) {
      for (const courseSlug of CORE_COURSES) {
        for (const lesson of getCoreLessons(courseSlug, locale)) {
          bindLessonMission(courseSlug, lesson.id, locale, {
            title: lesson.title,
            objective: lesson.subtitle,
            keyConcepts: lesson.keyConcepts,
          });
          boundCount += 1;
        }
      }

      for (const lesson of await getAiNativeLessons(locale)) {
        bindLessonMission("ai-native", lesson.id, locale, {
          title: lesson.title,
          objective: lesson.subtitle,
          keyConcepts: lesson.keyConcepts,
        });
        boundCount += 1;
      }

      for (const lesson of await getOperatorLessons(locale)) {
        bindLessonMission("ai-native-operator", lesson.id, locale, {
          title: lesson.title,
          objective: lesson.objective,
          keyConcepts: lesson.keyConcepts,
        });
        boundCount += 1;
      }

      for (const lesson of await getAllDataInfraLessons(locale)) {
        bindLessonMission("data-infrastructure", lesson.id, locale, {
          title: lesson.title,
          objective: lesson.hook,
          keyConcepts: lesson.keyConcepts,
        });
        boundCount += 1;
      }

      for (const chapter of await getAllDsLocalizedChapters(locale)) {
        if (!CANONICAL_LESSON_IDS["data-science"].includes(chapter.id)) {
          continue;
        }
        bindLessonMission("data-science", chapter.id, locale, {
          title: chapter.meta.title,
          objective: chapter.meta.subtitle,
        });
        boundCount += 1;
      }

      for (const chapter of await getAllDefLocalizedChapters(locale)) {
        bindLessonMission("data-engineering-fundamentals", chapter.id, locale, {
          title: chapter.meta.title,
          objective: chapter.meta.subtitle,
        });
        boundCount += 1;
      }
    }

    // Every canonical lesson of every course, once per reviewed locale.
    const canonicalTotal = COURSE_SLUGS.reduce(
      (sum, courseSlug) => sum + CANONICAL_LESSON_IDS[courseSlug].length,
      0,
    );
    expect(boundCount).toBe(canonicalTotal * LOCALES.length);
  });
});
