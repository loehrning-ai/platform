"use client";

import { useState, type JSX } from "react";
import { LessonShell } from "@/features/courses/components/lesson-shell";
import { useLessonReaderBar } from "@/features/courses/components/use-lesson-reader-bar";
import { LessonReference } from "@/features/courses/components/lesson-reference";
import { CourseProjectStudio } from "@/features/courses/projects/components/course-project-studio";
import { isCourseProjectCheckpointLesson } from "@/features/courses/projects/lib/checkpoint-selector";
import {
  AiNativeOperatorLessonSidebar,
  type AiNativeOperatorLessonNavItem,
} from "./lesson-sidebar";
import { AiNativeOperatorLessonReader } from "./lesson-reader";
import { getAiNativeOperatorCourseCopy } from "@/features/courses/ai-native-operator/lib/course-copy";
import type { AiNativeOperatorLesson } from "@/features/courses/ai-native-operator/lib/types";
import type { Locale } from "@/lib/i18n/locale";

export interface NextTarget {
  readonly href: string;
  readonly label: string;
  readonly kind: "lesson" | "module" | "final-assessment";
}

interface AiNativeOperatorLessonPageProps {
  readonly locale?: Locale;
  readonly lesson: AiNativeOperatorLesson;
  readonly navItems: readonly AiNativeOperatorLessonNavItem[];
  readonly prevHref: string | null;
  readonly prevTitle: string | null;
  readonly next: NextTarget;
}

/** Ties the shared `LessonShell` nav chrome to this course's sidebar + reader. */
export function AiNativeOperatorLessonPage({
  locale = "en",
  lesson,
  navItems,
  prevHref,
  prevTitle,
  next,
}: AiNativeOperatorLessonPageProps): JSX.Element {
  const [navOpen, setNavOpen] = useState(false);
  const reader = useLessonReaderBar({
    courseSlug: "ai-native-operator", lessonId: lesson.id,
    ordinal: navItems.findIndex((item) => item.moduleId === lesson.moduleId &&
      item.lessonNumber === lesson.lessonNumber) + 1,
    total: navItems.length, locale,
    next: {
      kind: "link", href: next.href,
      label: next.kind === "final-assessment" ?
        (locale === "de" ? "Zur Prüfung" : "Assessment") :
        (locale === "de" ? "Weiter" : "Next"),
    },
  });
  const copy = getAiNativeOperatorCourseCopy(locale).lesson;
  const isProjectCheckpoint = isCourseProjectCheckpointLesson(
    "ai-native-operator",
    lesson.id,
  );

  return (
    <LessonShell
      readerBar={reader.bar}
      contentRef={reader.contentRef}
      navOpen={navOpen}
      onNavOpenChange={setNavOpen}
      navLabel={copy.navLabel}
      openNavLabel={copy.openNav}
      closeNavLabel={copy.closeNav}
      collapseNavLabel={
        locale === "de"
          ? "Modulnavigation einklappen"
          : "Collapse module navigation"
      }
      expandNavLabel={
        locale === "de"
          ? "Modulnavigation ausklappen"
          : "Expand module navigation"
      }
      sidebar={
        <AiNativeOperatorLessonSidebar locale={locale} lessons={navItems} />
      }
    >
      {isProjectCheckpoint ? (
        <div className="mb-10">
          <CourseProjectStudio
            courseSlug="ai-native-operator"
            lessonId={lesson.id}
            locale={locale}
            lessonContext={{
              title: lesson.title,
              objective: lesson.objective,
              keyConcepts: lesson.keyConcepts,
            }}
          />
        </div>
      ) : null}
      <LessonReference
        key={lesson.id}
        locale={locale}
        title={lesson.title}
        objective={lesson.objective}
        headingLevel={isProjectCheckpoint ? 2 : 1}
        objectiveRepeatedAbove={isProjectCheckpoint}
      >
        <AiNativeOperatorLessonReader
          locale={locale}
          lesson={lesson}
          prevHref={prevHref}
          prevTitle={prevTitle}
          next={next}
        />
      </LessonReference>
    </LessonShell>
  );
}

export default AiNativeOperatorLessonPage;
