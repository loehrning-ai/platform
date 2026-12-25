import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function source(relativePath: string): string {
  return readFileSync(join(__dirname, "..", "..", "..", relativePath), "utf8");
}

describe("completion-evidence surface contract", () => {
  it("routes every aggregate and certificate selector through evidence policy", () => {
    const completion = source("features/courses/catalog/completion.ts");
    expect(completion).toMatch(
      /completedCanonicalLessonCount[\s\S]*return evidenceBackedCompletedCanonicalLessonCount/,
    );
    expect(completion).toMatch(
      /isCourseFullyCompleted[\s\S]*return isEvidenceBackedCourseFullyCompleted/,
    );
    expect(completion).toMatch(
      /isCourseCompletionEarned[\s\S]*return isEvidenceBackedCourseCompletionEarned/,
    );

    const foundationProgress = source("features/courses/core/progress.ts");
    expect(foundationProgress).toMatch(
      /getBlockCompletedLessons[\s\S]*getEvidenceBackedBlockCompletedLessons/,
    );

    const aiNativeProgress = source("features/courses/ai-native/lib/progress.ts");
    expect(aiNativeProgress).toMatch(
      /getCompletedLessonIds[\s\S]*getEvidenceBackedCompletedLessonIds/,
    );
    expect(aiNativeProgress).not.toMatch(
      /getModuleCompletedLessonCount[\s\S]*slice\.lessons\[id\]\?\.completed/,
    );
  });

  it("keeps lesson-level completion indicators on the shared evidence selector", () => {
    for (const relativePath of [
      "features/courses/progress/components/lesson-progress-ring.tsx",
    ]) {
      expect(source(relativePath), relativePath).toContain(
        "isEvidenceBackedLessonCompleted",
      );
    }

    expect(source("features/courses/components/kurs/lesson-layout.tsx")).toContain(
      "getEvidenceBackedCompletedLessonIds",
    );
  });

  it("keeps all current course and record surfaces off direct completion bits", () => {
    for (const relativePath of [
      "features/courses/ai-native/components/kurs/lesson-sidebar.tsx",
      "features/courses/components/technical-course-progress.tsx",
      "features/courses/components/kurs/completion-certificate-cta.tsx",
      "features/courses/components/kurs/certificate-page.tsx",
      "features/courses/components/kurs/course-assessment-cta.tsx",
      "features/courses/components/kurs/workshop-quiz-page.tsx",
      "features/courses/components/hub/learning-atlas.tsx",
      "app/konto/page.tsx",
      // The account page's per-course derivation moved into these two, so the
      // rule has to follow the code: the record list and the continuation card
      // are built here, from completedCanonicalLessonCount and
      // isCourseRecordEarned rather than raw completion bits.
      "features/account/overview/lib/account-data.ts",
      "features/account/overview/components/teilnahmebestaetigungen.tsx",
    ]) {
      expect(source(relativePath), relativePath).not.toMatch(
        /\.lessons\[[^\]]+\]\?*\.completed/,
      );
    }
  });
});
