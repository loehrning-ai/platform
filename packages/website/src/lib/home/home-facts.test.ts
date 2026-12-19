import { describe, expect, it } from "vitest";
import { COURSE_CATALOG } from "@/lib/courses/catalog";
import { courseGroupFor } from "@/lib/courses/tracks";
import { getDemosForLocale } from "@/lib/demos";
import {
  SPINE_COURSES,
  SPINE_LESSON_COUNT,
  SPINE_MINUTES,
  countWord,
  demoCount,
  formatHours,
  homeFacts,
} from "./home-facts";

describe("home facts", () => {
  it("derives the spine from the catalog, never a constant", () => {
    const expected = COURSE_CATALOG.filter(
      (course) => courseGroupFor(course.slug) === "spine",
    );
    expect(SPINE_COURSES.map((course) => course.slug)).toEqual(
      expected.map((course) => course.slug),
    );
    expect(SPINE_LESSON_COUNT).toBe(
      expected.reduce((sum, course) => sum + course.totalLessons, 0),
    );
    expect(SPINE_MINUTES).toBe(
      expected.reduce((sum, course) => sum + course.durationMinutes, 0),
    );
  });

  it("matches the demo registry in both locales", () => {
    for (const locale of ["de", "en"] as const) {
      expect(demoCount(locale)).toBe(getDemosForLocale(locale).length);
      expect(homeFacts(locale).demos).toBe(demoCount(locale));
    }
  });

  it("reports four courses, 35 lessons and seven demos today", () => {
    const facts = homeFacts("de");
    expect(facts.courses).toBe(4);
    expect(facts.lessons).toBe(35);
    expect(facts.demos).toBe(7);
  });

  it("rounds hours to the nearest half hour with locale decimals", () => {
    expect(formatHours(213, "de")).toBe("3,5");
    expect(formatHours(213, "en")).toBe("3.5");
    expect(formatHours(240, "de")).toBe("4");
    expect(formatHours(90, "en")).toBe("1.5");
  });

  it("writes small counts as words and large ones as digits", () => {
    expect(countWord(4, "de")).toBe("vier");
    expect(countWord(7, "en")).toBe("seven");
    expect(countWord(35, "de")).toBe("35");
  });
});
