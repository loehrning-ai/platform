import { describe, expect, it } from "vitest";
import { existsSync, statSync } from "node:fs";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import {
  ALL_COURSE_CATALOG,
  COURSE_CATALOG,
  IMPORTED_COURSE_CATALOG,
  IMPORTED_COURSE_SOURCE_COMMIT,
  PORTED_COURSE_CATALOG,
  getCatalogCourse,
  getImportedCourse,
} from "./catalog";
import { getBlocks, getTotalLessonCount } from "@/features/courses/core/data";
import {
  getAllLessons as getAllAiNativeLessons,
  getModules as getAiNativeModules,
} from "@/features/courses/ai-native/lib/data";
import {
  getDataInfraTotalLessons,
  getDataInfraTracks,
} from "@/features/courses/data-infrastructure/lib/data";
import { COURSE_SLUGS } from "@/features/courses/core/types";
import { getRegisteredCourseSlugs } from "@/features/courses/core/config";
import { DEF_CHAPTER_IDS } from "@/features/courses/data-engineering-fundamentals/lib/types";
import { DS_NUMBERED_CHAPTER_IDS } from "@/features/courses/data-science/lib/types";
import { CANONICAL_LESSON_IDS } from "./completion";
import { courseGroupFor } from "./tracks";

function sha256(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

describe("course catalog (shared course architecture)", () => {
  it("lists all eight native courses in the recommended learning order", () => {
    expect(COURSE_CATALOG.map((c) => c.slug)).toEqual([
      "ki-fuehrerschein",
      "ki-und-gesellschaft",
      "eu-ai-act-kurs",
      "ai-native",
      "data-infrastructure",
      "data-engineering-fundamentals",
      "data-science",
      "ai-native-operator",
    ]);
  });

  it("numbers the learning-path steps 1 through 8", () => {
    expect(COURSE_CATALOG.map((c) => c.step)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(
      COURSE_CATALOG.map((c) => c.eyebrow.match(/^Schritt (\d{2})/)?.[1]),
    ).toEqual(["01", "02", "03", "04", "05", "06", "07", "08"]);
  });

  it("no longer lists the removed Claude and Codex courses", () => {
    const slugs: readonly string[] = ALL_COURSE_CATALOG.map((c) => c.slug);
    expect(slugs).not.toContain("claude");
    expect(slugs).not.toContain("codex");
    expect(
      ALL_COURSE_CATALOG.some((c) => /open-source\/(?:claude|codex)/.test(c.href)),
    ).toBe(false);
  });

  it("only references slugs registered in the shared course engine", () => {
    for (const c of COURSE_CATALOG) {
      expect(COURSE_SLUGS).toContain(c.slug);
    }
  });

  it("IMPORTED_COURSE_CATALOG is empty: every ported course has now flipped to nativeStatus live ", () => {
    expect(IMPORTED_COURSE_CATALOG).toEqual([]);
  });

  it("ai-native-operator's flipped COURSE_CATALOG entry retains its provenance fields ", () => {
    const c = getCatalogCourse("ai-native-operator")!;
    expect(c.href).toBe("/kurse/open-source/ai-native-operator");
    expect(c.nativeStatus).toBe("live");
    expect(c.launchHref).toMatch(
      /^https:\/\/loehrning\.github\.io\/interactive-courses\//,
    );
    // public-content contract: "Quelle" list links are commit-pinned so the
    // /open-source list and the detail pages agree on the same tree. The
    // upstream source folder is "ai-native" (never "ai-native-operator") —
    // the exact collision risk this migration guarded against throughout.
    expect(c.sourceHref).toBe(
      `https://github.com/Mavengence/interactive-courses/tree/${IMPORTED_COURSE_SOURCE_COMMIT}/ai-native`,
    );
    expect(c.sourceCommitHref).toMatch(
      new RegExp(
        `^https://github\\.com/Mavengence/interactive-courses/tree/${IMPORTED_COURSE_SOURCE_COMMIT}/`,
      ),
    );
    expect(c.licenseHref).toMatch(/^\/imported-courses\/licenses\//);
  });

  it("keeps every launchHref host on the external-dependency allowlist", () => {
    // public-content contract (DECISION recorded there): the live courses run on
    // the GitHub Pages site of the interactive-courses repository. When that
    // host is retired or migrated, every launchHref must be repointed in the
    // SAME commit that retires it, and this allowlist must be updated in that
    // commit. This test exists to force that coordination; never delete it,
    // update the allowlist instead.
    const LAUNCH_HREF_HOST_ALLOWLIST: readonly string[] = [
      "loehrning.github.io",
    ];
    expect(PORTED_COURSE_CATALOG).toHaveLength(4);
    for (const c of PORTED_COURSE_CATALOG) {
      const host = new URL(c.launchHref).host;
      expect(
        LAUNCH_HREF_HOST_ALLOWLIST,
        `${c.slug}: launchHref host ${host} is not on the allowlist`,
      ).toContain(host);
    }
  });

  it("keeps ai-native-operator's structure aligned with the source repository, now inside COURSE_CATALOG", () => {
    const c = getCatalogCourse("ai-native-operator")!;
    expect({
      unitCount: c.unitCount,
      unitLabel: c.unitLabel,
      totalLessons: c.totalLessons,
      lessonCountLabel: c.lessonCountLabel,
    }).toEqual({
      unitCount: 9,
      unitLabel: "Module",
      totalLessons: 39,
      lessonCountLabel: "39 Lektionen",
    });
  });

  it("exposes a combined display catalog without changing native course semantics", () => {
    expect(ALL_COURSE_CATALOG).toHaveLength(8);
    expect(COURSE_CATALOG).toHaveLength(8);
    expect(IMPORTED_COURSE_CATALOG).toHaveLength(0);
  });

  //: the structural split is asserted via nativeStatus,
  // not array identity — catches an entry silently drifting out of sync
  // (e.g. landing in COURSE_CATALOG without nativeStatus: "live").
  it("partitions ALL_COURSE_CATALOG by nativeStatus exactly onto COURSE_CATALOG/IMPORTED_COURSE_CATALOG", () => {
    const liveSlugs = ALL_COURSE_CATALOG.filter(
      (c) => c.nativeStatus === "live",
    ).map((c) => c.slug);
    const pendingSlugs = ALL_COURSE_CATALOG.filter(
      (c) => c.nativeStatus === "pending",
    ).map((c) => c.slug);
    expect(liveSlugs).toEqual(COURSE_CATALOG.map((c) => c.slug));
    expect(pendingSlugs).toEqual(IMPORTED_COURSE_CATALOG.map((c) => c.slug));
    expect(liveSlugs.length + pendingSlugs.length).toBe(
      ALL_COURSE_CATALOG.length,
    );
  });

  it("carries nativeStatus: all eight shipped courses are live and no pending import is exposed", () => {
    for (const c of COURSE_CATALOG) {
      expect(c.nativeStatus, c.slug).toBe("live");
    }
    for (const c of IMPORTED_COURSE_CATALOG) {
      expect(c.nativeStatus, c.slug).toBe("pending");
    }
    // Every ALL_COURSE_CATALOG entry exposes nativeStatus uniformly,
    // regardless of which underlying array it came from.
    for (const c of ALL_COURSE_CATALOG) {
      expect(["live", "pending"]).toContain(c.nativeStatus);
    }
  });

  it("has positive native course counts for progress-bearing courses", () => {
    for (const c of COURSE_CATALOG) {
      expect(c.totalLessons).toBeGreaterThan(0);
      expect(c.unitCount).toBeGreaterThan(0);
    }
  });

  it("keeps card descriptions factual and free of credential marketing claims", () => {
    const germanCoreCourses = COURSE_CATALOG.filter(
      (course) => courseGroupFor(course.slug) === "spine",
    );
    const technicalCourses = COURSE_CATALOG.filter(
      (course) => courseGroupFor(course.slug) === "deeper",
    );

    expect(germanCoreCourses).toHaveLength(4);
    expect(
      germanCoreCourses.some((course) =>
        /\bZertifikat\b/i.test(course.description),
      ),
    ).toBe(false);
    expect(technicalCourses).toHaveLength(4);
    for (const course of COURSE_CATALOG) {
      expect(course.description, course.slug).not.toMatch(
        /selbst ausgestelltem Certificate|akkreditiert|amtlich anerkannt|zertifizierte Kompetenz/iu,
      );
    }
  });

  it("derives native catalog counts from the current course content", async () => {
    const ki = getCatalogCourse("ki-fuehrerschein");
    expect(ki?.totalLessons).toBe(getTotalLessonCount("ki-fuehrerschein"));
    expect(ki?.unitCount).toBe(getBlocks("ki-fuehrerschein").length);

    const eu = getCatalogCourse("eu-ai-act-kurs");
    expect(eu?.totalLessons).toBe(getTotalLessonCount("eu-ai-act-kurs"));
    expect(eu?.unitCount).toBe(getBlocks("eu-ai-act-kurs").length);

    const society = getCatalogCourse("ki-und-gesellschaft");
    expect(society?.totalLessons).toBe(
      getTotalLessonCount("ki-und-gesellschaft"),
    );
    expect(society?.unitCount).toBe(getBlocks("ki-und-gesellschaft").length);

    const aiNative = getCatalogCourse("ai-native");
    expect(aiNative?.totalLessons).toBe((await getAllAiNativeLessons()).length);
    expect(aiNative?.unitCount).toBe(getAiNativeModules().length);

    const dataInfra = getCatalogCourse("data-infrastructure");
    expect(dataInfra?.totalLessons).toBe(getDataInfraTotalLessons());
    expect(dataInfra?.unitCount).toBe(getDataInfraTracks().length);
  });

  it("keeps totalLessons in sync with CANONICAL_LESSON_IDS for every course", () => {
    // Two separately hand-maintained sources feed the same displayed
    // percentage: this catalog's totalLessons (above) versus the progress
    // pipeline's CANONICAL_LESSON_IDS (lib/courses/completion.ts), which
    // gates lesson-proof completion. The test above already guards
    // totalLessons against course CONTENT for 5 of the 8 courses; this one
    // guards it against the PROGRESS source for all 8 — a course.slug is
    // always a CourseSlug (COURSE_SLUGS enumerates exactly these eight), and
    // CANONICAL_LESSON_IDS is total over CourseSlug, so every course has an
    // entry to check. A silent drift here produces a wrong percentage on
    // every /konto card without either total individually looking wrong.
    for (const course of COURSE_CATALOG) {
      expect(
        CANONICAL_LESSON_IDS[course.slug].length,
        `${course.slug}: totalLessons (${course.totalLessons}) must match CANONICAL_LESSON_IDS.length (${CANONICAL_LESSON_IDS[course.slug].length})`,
      ).toBe(course.totalLessons);
    }
  });

  it("reconciles data-engineering-fundamentals's totalLessons/unitCount to the real 12 chapters ", () => {
    const def = getCatalogCourse("data-engineering-fundamentals");
    expect(def?.totalLessons).toBe(DEF_CHAPTER_IDS.length);
    expect(def?.totalLessons).toBe(12);
    expect(def?.unitCount).toBe(12);
    expect(def?.lessonCountLabel).toBe("12 Kapitel");
    expect(def?.nativeStatus).toBe("live");
    expect(def?.startHref).toBe(
      "/kurse/open-source/data-engineering-fundamentals/home",
    );
  });

  it("retains data-engineering-fundamentals's open-source provenance fields after the flip to native", () => {
    const def = getCatalogCourse("data-engineering-fundamentals");
    expect(def?.imageSrc).toMatch(/^\/imported-courses\/screenshots\/.+\.jpg$/);
    expect(def?.sourceCommit).toBe(IMPORTED_COURSE_SOURCE_COMMIT);
    expect(def?.imageSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(def?.licenseSha256).toMatch(/^[a-f0-9]{64}$/);
    const imagePath = join(process.cwd(), "public", def!.imageSrc!);
    const licensePath = join(process.cwd(), "public", def!.licenseHref!);
    expect(existsSync(imagePath)).toBe(true);
    expect(existsSync(licensePath)).toBe(true);
    expect(sha256(imagePath)).toBe(def!.imageSha256);
    expect(sha256(licensePath)).toBe(def!.licenseSha256);
  });

  it("reconciles data-science's totalLessons/unitCount to the 12 numbered chapters ", () => {
    const ds = getCatalogCourse("data-science");
    expect(ds?.totalLessons).toBe(DS_NUMBERED_CHAPTER_IDS.length);
    expect(ds?.totalLessons).toBe(12);
    expect(ds?.unitCount).toBe(12);
    expect(ds?.lessonCountLabel).toBe("12 Kapitel");
    expect(ds?.nativeStatus).toBe("live");
    // Unlike data-engineering-fundamentals, the Overview lives at the bare
    // course root (not a "/home" chapter slug) — startHref points directly
    // there.
    expect(ds?.startHref).toBe("/kurse/open-source/data-science");
  });

  it("retains data-science's open-source provenance fields after the flip to native", () => {
    const ds = getCatalogCourse("data-science");
    expect(ds?.imageSrc).toMatch(/^\/imported-courses\/screenshots\/.+\.jpg$/);
    expect(ds?.sourceCommit).toBe(IMPORTED_COURSE_SOURCE_COMMIT);
    expect(ds?.imageSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(ds?.licenseSha256).toMatch(/^[a-f0-9]{64}$/);
    const imagePath = join(process.cwd(), "public", ds!.imageSrc!);
    const licensePath = join(process.cwd(), "public", ds!.licenseHref!);
    expect(existsSync(imagePath)).toBe(true);
    expect(existsSync(licensePath)).toBe(true);
    expect(sha256(imagePath)).toBe(ds!.imageSha256);
    expect(sha256(licensePath)).toBe(ds!.licenseSha256);
  });

  it("has local, hash-pinned screenshot and license files for all four ported courses", () => {
    expect(PORTED_COURSE_CATALOG).toHaveLength(4);
    for (const c of PORTED_COURSE_CATALOG) {
      expect(c.totalLessons).toBeGreaterThan(0);
      expect(c.unitCount).toBeGreaterThan(0);
      expect(c.imageSrc).toMatch(/^\/imported-courses\/screenshots\/.+\.jpg$/);
      expect(c.lessonCountLabel).toContain(String(c.totalLessons));
      expect(c.sourceFacts.length).toBeGreaterThanOrEqual(3);
      expect(c.sourceCommit).toBe(IMPORTED_COURSE_SOURCE_COMMIT);
      expect(c.sourceImagePath).toMatch(/^docs\/screenshots\/.+\.jpg$/);
      expect(c.sourceLicensePath).toMatch(
        /(^LICENSE$|LICENSE\.txt$|\/LICENSE$)/,
      );
      expect(c.imageSha256).toMatch(/^[a-f0-9]{64}$/);
      expect(c.licenseSha256).toMatch(/^[a-f0-9]{64}$/);
      expect(c.licenseSizeBytes).toBeGreaterThan(0);
      const imagePath = join(process.cwd(), "public", c.imageSrc);
      const licensePath = join(process.cwd(), "public", c.licenseHref);
      expect(existsSync(imagePath)).toBe(true);
      expect(existsSync(licensePath)).toBe(true);
      expect(sha256(imagePath)).toBe(c.imageSha256);
      expect(sha256(licensePath)).toBe(c.licenseSha256);
      expect(statSync(licensePath).size).toBe(c.licenseSizeBytes);
    }
  });

  it("uses internal landing + start hrefs that begin with the course base path", () => {
    // "data-infrastructure"/"data-engineering-fundamentals"/
    // "data-science"/"ai-native-operator" are deliberate exceptions: their
    // URLs stay under
    // /kurse/open-source/<slug> across the imported-to-native flip instead
    // of moving to a top-level /<slug> path like the 4 foundation courses, so
    // their public URLs never break.
    const HREF_OVERRIDE: Partial<Record<string, string>> = {
      "ai-native": "ai-native",
      "data-infrastructure": "kurse/open-source/data-infrastructure",
      "data-engineering-fundamentals":
        "kurse/open-source/data-engineering-fundamentals",
      "data-science": "kurse/open-source/data-science",
      "ai-native-operator": "kurse/open-source/ai-native-operator",
    };
    for (const c of COURSE_CATALOG) {
      expect(c.href).toBe(`/${HREF_OVERRIDE[c.slug] ?? c.slug}`);
      expect(c.startHref.startsWith(c.href)).toBe(true);
      expect(c.continueHref.startsWith(c.href)).toBe(true);
    }
  });

  it("getCatalogCourse resolves by slug and returns undefined for unknown", () => {
    expect(getCatalogCourse("ai-native")?.title).toBe("Mit KI arbeiten");
    expect(getCatalogCourse("data-infrastructure")?.title).toBe(
      "Data Infrastructure",
    );
    expect(getCatalogCourse("data-infrastructure")?.language).toBe(
      "Deutsch + Englisch",
    );
    // @ts-expect-error — exercising the not-found branch with an invalid slug
    expect(getCatalogCourse("does-not-exist")).toBeUndefined();
  });

  it("getImportedCourse resolves nothing: every imported course (including ai-native-operator, ) has moved to COURSE_CATALOG", () => {
    expect(getImportedCourse("ai-native-operator")).toBeUndefined();
    expect(getImportedCourse("ai-native")).toBeUndefined();
    expect(getImportedCourse("data-science")).toBeUndefined();
  });

  it("getCatalogCourse resolves ai-native-operator with bilingual availability", () => {
    expect(getCatalogCourse("ai-native-operator")?.language).toBe(
      "Deutsch + Englisch",
    );
    expect(getCatalogCourse("ai-native-operator")?.title).toBe(
      "The AI-Native Operator",
    );
  });
});
