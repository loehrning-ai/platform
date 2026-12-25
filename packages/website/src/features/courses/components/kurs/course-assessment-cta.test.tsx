import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import {
  CANONICAL_LESSON_IDS,
  CANONICAL_SECTION_IDS,
  isEvidenceGatedCourseSlug,
  lessonCompletionEvidenceCheckpointId,
  operatorLessonEvidenceCheckpointIds,
} from "@/features/courses/catalog/completion";
import { getCourseProjectIdentity } from "@/features/courses/projects/lib/identity";
import { serializeCourseProjectProgress } from "@/features/courses/projects/lib/persistence";
import { verifiedCourseProjectArtifact } from "@/features/courses/projects/lib/test-artifact";
import type { CourseSlug } from "@/features/courses/core/types";
import {
  checkpointKey,
  type UnifiedProgress,
  type UnifiedCourseSlice,
} from "@/features/courses/progress/lib/types";

type Owner = {
  readonly kind: "unknown" | "anonymous";
  readonly generation: number;
};

const harness = vi.hoisted(() => ({
  owner: { kind: "unknown", generation: 0 } as Owner,
  ownerListener: null as ((owner: Owner) => void) | null,
  progressListener: null as ((progress: UnifiedProgress) => void) | null,
}));

vi.mock("@/features/courses/progress/lib/browser-learning-storage", () => ({
  getLearningOwnerContext: () => harness.owner,
  subscribeLearningOwner: (listener: (owner: Owner) => void) => {
    harness.ownerListener = listener;
    return () => {
      harness.ownerListener = null;
    };
  },
}));

vi.mock("@/features/courses/progress/lib/store", () => ({
  subscribe: (listener: (progress: UnifiedProgress) => void) => {
    harness.progressListener = listener;
    return () => {
      harness.progressListener = null;
    };
  },
}));

vi.mock("framer-motion", async () => {
  const { createElement, forwardRef, Fragment } = await import("react");
  const DROP = new Set([
    "initial",
    "animate",
    "exit",
    "transition",
    "variants",
    "custom",
  ]);
  const MotionSection = forwardRef<HTMLElement, Record<string, unknown>>(
    (props, ref) => {
      const cleanProps: Record<string, unknown> = {};
      for (const key in props) {
        if (!DROP.has(key)) cleanProps[key] = props[key];
      }
      return createElement("section", { ...cleanProps, ref });
    },
  );
  const Provider = ({ children }: { children?: unknown }) =>
    createElement(Fragment, null, children as never);
  return {
    m: { section: MotionSection },
    MotionConfig: Provider,
    LazyMotion: Provider,
    domAnimation: {},
  };
});

import { AiNativeQuizCertCta } from "@/features/courses/ai-native/components/kurs/quiz-cert-cta";
import { CourseAssessmentCta } from "./course-assessment-cta";

function courseSlice(
  courseSlug: CourseSlug,
  completedLessons: number,
  quizPassed: boolean,
  capstoneSubmitted = false,
  projectCompleted = false,
): UnifiedCourseSlice {
  const now = "2026-07-29T10:00:00.000Z";
  const lessons = Object.fromEntries(
    CANONICAL_LESSON_IDS[courseSlug]
      .slice(0, completedLessons)
      .map((lessonId) => [
        lessonId,
        {
          sectionsRead: isEvidenceGatedCourseSlug(courseSlug)
            ? (CANONICAL_SECTION_IDS[courseSlug][lessonId] ?? [])
            : [],
          quizScore: isEvidenceGatedCourseSlug(courseSlug) ? 1 : null,
          quizTotal: isEvidenceGatedCourseSlug(courseSlug) ? 1 : null,
          completed: true,
          exercisesCompleted: {},
        },
      ]),
  );
  if (projectCompleted) {
    const identity = getCourseProjectIdentity(courseSlug);
    const lesson = lessons[identity.progressLessonId] ?? {
      sectionsRead: [],
      quizScore: null,
      quizTotal: null,
      completed: false,
      exercisesCompleted: {},
    };
    lessons[identity.progressLessonId] = {
      ...lesson,
      exercisesCompleted: {
        ...lesson.exercisesCompleted,
        [identity.id]: {
          exerciseId: identity.id,
          kind: `course-project-${identity.engineKind}`,
          completed: true,
          score: 1,
          attempts: 1,
          completedAt: now,
          skipped: false,
          summary: serializeCourseProjectProgress(
            "Verified",
            verifiedCourseProjectArtifact(courseSlug),
          ),
        },
      },
    };
  }
  return {
    lessons,
    workshopQuiz: {
      passed: quizPassed,
      score: quizPassed ? 0.9 : 0,
      completedAt: quizPassed ? now : null,
    },
    capstoneSubmitted,
    startedAt: now,
    lastActivity: now,
  };
}

function progressFor(
  courseSlug: CourseSlug,
  completedLessons: number,
  quizPassed = false,
  capstoneSubmitted = false,
  projectCompleted = false,
): UnifiedProgress {
  const completedIds = CANONICAL_LESSON_IDS[courseSlug].slice(
    0,
    completedLessons,
  );
  return {
    schemaVersion: 3,
    courses: {
      [courseSlug]: courseSlice(
        courseSlug,
        completedLessons,
        quizPassed,
        capstoneSubmitted,
        projectCompleted,
      ),
    },
    xp: 0,
    checkpoints: isEvidenceGatedCourseSlug(courseSlug)
      ? Object.fromEntries(
          completedIds.flatMap((lessonId) => [
            [
              checkpointKey(
                lessonId,
                lessonCompletionEvidenceCheckpointId(courseSlug),
              ),
              true,
            ],
            ...(courseSlug === "ai-native-operator"
              ? operatorLessonEvidenceCheckpointIds(lessonId).map(
                  (checkpointId) => [
                    checkpointKey(lessonId, checkpointId),
                    true,
                  ],
                )
              : []),
          ]),
        )
      : {},
    badges: {},
    streak: { days: 0, last: null },
    lastActivity: "2026-07-29T10:00:00.000Z",
  };
}

function resolveOwner(): void {
  act(() => {
    harness.owner = {
      kind: "anonymous",
      generation: harness.owner.generation + 1,
    };
    harness.ownerListener?.(harness.owner);
  });
}

function emitProgress(progress: UnifiedProgress): void {
  act(() => {
    harness.progressListener?.(progress);
  });
}

beforeEach(() => {
  harness.owner = { kind: "unknown", generation: 0 };
  harness.ownerListener = null;
  harness.progressListener = null;
});

afterEach(cleanup);

describe("<CourseAssessmentCta>", () => {
  it("keeps owner-unknown progress unresolved and exposes no premature route", () => {
    render(<CourseAssessmentCta courseSlug="ai-native-operator" locale="en" />);

    emitProgress(progressFor("ai-native-operator", 0));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Checking course progress…",
    );
    expect(screen.getByRole("region")).toHaveAttribute(
      "data-assessment-state",
      "loading",
    );
    expect(
      document.querySelector(
        'a[href="/en/kurse/open-source/ai-native-operator/quiz"]',
      ),
    ).toBeNull();
    expect(
      document.querySelector(
        'a[href="/en/kurse/open-source/ai-native-operator/zertifikat"]',
      ),
    ).toBeNull();
  });

  it("keeps incomplete and corrupt passed-bit states locked with exact requirements", () => {
    render(<CourseAssessmentCta courseSlug="ai-native-operator" locale="en" />);
    resolveOwner();

    emitProgress(progressFor("ai-native-operator", 38, true));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Complete all 39 lessons to unlock the quiz.",
    );
    expect(screen.getByText("38 of 39 lessons complete")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Quiz locked" })).toBeDisabled();
    expect(
      document.querySelector(
        'a[href="/en/kurse/open-source/ai-native-operator/quiz"]',
      ),
    ).toBeNull();
    expect(
      document.querySelector(
        'a[href="/en/kurse/open-source/ai-native-operator/zertifikat"]',
      ),
    ).toBeNull();
  });

  it("updates the Operator course from ready to passed without remounting", () => {
    render(<CourseAssessmentCta courseSlug="ai-native-operator" locale="en" />);
    resolveOwner();

    emitProgress(progressFor("ai-native-operator", 39));

    expect(screen.getByRole("status")).toHaveTextContent(
      "The final quiz is unlocked.",
    );
    expect(
      screen.getByRole("link", { name: "Start quiz" }),
    ).toHaveAttribute("href", "/en/kurse/open-source/ai-native-operator/quiz");
    expect(
      screen.queryByRole("link", {
        // Copy lock updated: English UI copy names completion documents "certificate of participation", including the Operator course that used to say "Course Completion Record".
        name: "Download Certificate of participation",
      }),
    ).not.toBeInTheDocument();

    emitProgress(progressFor("ai-native-operator", 39, true));

    expect(screen.getByRole("status")).toHaveTextContent("Passed.");
    expect(screen.getByRole("link", { name: "Retake quiz" })).toHaveAttribute(
      "href",
      "/en/kurse/open-source/ai-native-operator/quiz",
    );
    expect(
      screen.getByRole("link", {
        name: "Download Certificate of participation",
      }),
    ).toHaveAttribute("href", "/en/kurse/open-source/ai-native-operator/zertifikat");
  });

  it("uses the Operator configuration, isolated progress slice, and exact routes", () => {
    render(<CourseAssessmentCta courseSlug="ai-native-operator" locale="en" />);
    resolveOwner();

    emitProgress(
      progressFor(
        "data-science",
        CANONICAL_LESSON_IDS["data-science"].length,
        true,
      ),
    );
    expect(screen.getByText("Quiz locked")).toBeInTheDocument();
    expect(screen.getByText("0 of 39 lessons complete")).toBeInTheDocument();

    emitProgress(progressFor("ai-native-operator", 39));

    expect(
      screen.getByText("22 questions · 70% to pass · 28 minutes"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Start quiz" }),
    ).toHaveAttribute("href", "/en/kurse/open-source/ai-native-operator/quiz");

    emitProgress(progressFor("ai-native-operator", 39, true));
    expect(
      screen.getByRole("link", {
        // Copy lock updated: English UI copy names completion documents "certificate of participation", including the Operator course that used to say "Course Completion Record".
        name: "Download Certificate of participation",
      }),
    ).toHaveAttribute(
      "href",
      "/en/kurse/open-source/ai-native-operator/zertifikat",
    );
  });

  it("preserves the historical German AI-Native capstone alternative without calling it a verified project", () => {
    render(<AiNativeQuizCertCta />);
    resolveOwner();

    emitProgress(progressFor("ai-native", 8));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Schließe alle 9 Lektionen ab",
    );
    expect(screen.getByText("Quiz gesperrt")).toBeInTheDocument();
    expect(document.querySelector('a[href="/ai-native/kurs/quiz"]')).toBeNull();

    emitProgress(progressFor("ai-native", 9, false, true));

    expect(screen.getByRole("status")).toHaveTextContent(
      "frühere Capstone-Selbstprüfung",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "verifiziert das neue angewandte Projekt nicht",
    );
    expect(
      screen.getByRole("link", { name: "Quiz starten" }),
    ).toHaveAttribute("href", "/ai-native/kurs/quiz");
    expect(
      screen.getByRole("link", {
        name: "Teilnahmebestätigung herunterladen",
      }),
    ).toHaveAttribute("href", "/ai-native/kurs/zertifikat");

    emitProgress(progressFor("ai-native", 9, true));
    expect(
      screen.getByRole("link", { name: "Quiz wiederholen" }),
    ).toBeInTheDocument();
  });

  it("labels exact AI-Native project evidence as the applied-project path", () => {
    render(<AiNativeQuizCertCta />);
    resolveOwner();

    emitProgress(progressFor("ai-native", 9, false, false, true));

    expect(screen.getByRole("status")).toHaveTextContent(
      "angewandte Projekt sind abgeschlossen",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "kein serverbestätigter Abschlussnachweis",
    );
    expect(
      screen.queryByRole("link", {
        name: "Teilnahmebestätigung herunterladen",
      }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("status")).not.toHaveTextContent(
      "frühere Capstone-Selbstprüfung",
    );
  });
});
