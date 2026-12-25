import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { KursContent as KiFuehrerscheinHub } from "@/features/courses/ki-fuehrerschein/components/kurs-content";
import type { ComponentType } from "react";
import type { BlockSummary } from "@/features/courses/core/types";
import type { Locale } from "@/lib/i18n/locale";
import { KursContent as EuAiActHub } from "@/features/courses/eu-ai-act-kurs/components/kurs-content";
import { KursContent as SocietyHub } from "@/features/courses/ki-und-gesellschaft/components/kurs-content";
import {
  CANONICAL_LESSON_IDS,
  isLessonEngineCourse,
} from "@/features/courses/catalog/completion";
import type { ModuleOverviewModule } from "@/features/courses/lesson-engine/components/module-overview";
import type { CourseSlug } from "@/features/courses/core/types";
import {
  __resetCacheForTests,
  isEvidenceBackedCertificateEligible,
  markLessonCompleted,
  saveWorkshopQuizResult,
} from "@/features/courses/progress/lib";
import { URL_STATE_CHANGE_EVENT } from "@/lib/navigation/url-state";

type LegacyHubProps = {
  readonly blocks: readonly BlockSummary[];
  readonly totalLessons: number;
  readonly locale?: Locale;
};

// Lesson-engine hubs are the shared ModuleOverview, which takes module
// summaries; adapt them to the shared legacy-hub harness below.
type EngineHub = ComponentType<{
  readonly modules: readonly ModuleOverviewModule[];
  readonly locale?: Locale;
}>;

function engineHubAdapter(
  slug: CourseSlug,
  EngineHubComponent: EngineHub,
): ComponentType<LegacyHubProps> {
  function EngineHubAdapter({ locale }: LegacyHubProps) {
    return (
      <EngineHubComponent
        locale={locale}
        modules={[
          {
            id: "block_1",
            title: "Modul",
            description: "",
            durationMinutes: 45,
            orderIndex: 0,
            lessons: CANONICAL_LESSON_IDS[slug].map((id) => ({
              id,
              title: id,
              durationMinutes: 5,
            })),
          },
        ]}
      />
    );
  }
  return EngineHubAdapter;
}

const CASES: readonly (readonly [CourseSlug, ComponentType<LegacyHubProps>])[] = [
  ["ki-fuehrerschein", engineHubAdapter("ki-fuehrerschein", KiFuehrerscheinHub)],
  ["eu-ai-act-kurs", engineHubAdapter("eu-ai-act-kurs", EuAiActHub)],
  ["ki-und-gesellschaft", engineHubAdapter("ki-und-gesellschaft", SocietyHub)],
];

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
  __resetCacheForTests();
});

afterEach(cleanup);

describe("foundation course hub evidence gates", () => {
  for (const [slug, Hub] of CASES) {
    it(`${slug} removes imported progress from locale-switch targets`, async () => {
      const urlStateListener = vi.fn();
      window.addEventListener(URL_STATE_CHANGE_EVENT, urlStateListener);
      window.history.replaceState(
        null,
        "",
        `/${slug}/kurs#progress=invalid-private-payload`,
      );

      render(
        <Hub
          blocks={[]}
          totalLessons={CANONICAL_LESSON_IDS[slug].length}
          locale="en"
        />,
      );

      await waitFor(() => {
        expect(window.location.hash).toBe("");
        expect(urlStateListener).toHaveBeenCalledOnce();
      });
      window.removeEventListener(URL_STATE_CHANGE_EVENT, urlStateListener);
    });

    it(`${slug} does not present a legacy raw pass as a completion record`, async () => {
      for (const lessonId of CANONICAL_LESSON_IDS[slug]) {
        markLessonCompleted(slug satisfies CourseSlug, lessonId);
      }
      saveWorkshopQuizResult(slug, 1, true);
      expect(isEvidenceBackedCertificateEligible(slug)).toBe(false);

      render(
        <Hub
          blocks={[]}
          totalLessons={CANONICAL_LESSON_IDS[slug].length}
          locale="en"
        />,
      );

      await waitFor(() => {
        expect(screen.queryByRole("link", { name: /Passed:/ })).toBeNull();
        expect(screen.queryByRole("link", { name: /Download/ })).toBeNull();
        if (isLessonEngineCourse(slug)) {
          // The module overview counts evidence-backed lessons only.
          const total = CANONICAL_LESSON_IDS[slug].length;
          expect(
            screen.getByRole("img", { name: `0 of ${total} lessons complete` }),
          ).toBeInTheDocument();
        } else {
          expect(screen.getByText("0/1")).toBeInTheDocument();
        }
      });
    });
  }
});
