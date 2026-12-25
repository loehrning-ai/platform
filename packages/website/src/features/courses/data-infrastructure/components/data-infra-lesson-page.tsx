"use client";

import { useState, type JSX } from "react";
import { LessonShell } from "@/features/courses/components/lesson-shell";
import { useLessonReaderBar } from "@/features/courses/components/use-lesson-reader-bar";
import { LessonReference } from "@/features/courses/components/lesson-reference";
import { CourseProjectStudio } from "@/features/courses/projects/components/course-project-studio";
import { isCourseProjectCheckpointLesson } from "@/features/courses/projects/lib/checkpoint-selector";
import {
  DataInfraLessonSidebar,
  type DataInfraLessonNavItem,
} from "./data-infra-lesson-sidebar";
import { DataInfraLessonReader } from "./data-infra-lesson-reader";
import type {
  DataInfraLesson,
  DataInfraTrack,
} from "@/features/courses/data-infrastructure/lib/types";
import { getDataInfraCourseCopy } from "@/features/courses/data-infrastructure/lib/course-copy";
import type { Locale } from "@/lib/i18n/locale";
import { localizeHref } from "@/lib/i18n/locale";

interface DataInfraLessonPageProps {
  readonly locale: Locale;
  readonly lesson: DataInfraLesson;
  readonly tracks: readonly DataInfraTrack[];
  readonly navItems: readonly DataInfraLessonNavItem[];
  readonly totalLessons: number;
  readonly prevHref: string | null;
  readonly nextHref: string | null;
}

/** Ties the shared `LessonShell` nav chrome to this course's sidebar + reader. */
export function DataInfraLessonPage({
  locale,
  lesson,
  tracks,
  navItems,
  totalLessons,
  prevHref,
  nextHref,
}: DataInfraLessonPageProps): JSX.Element {
  const [navOpen, setNavOpen] = useState(false);
  const reader = useLessonReaderBar({
    courseSlug: "data-infrastructure", lessonId: lesson.id, ordinal: lesson.number,
    total: totalLessons, locale,
    next: {
      kind: "link",
      href: nextHref ?? localizeHref("/kurse/open-source/data-infrastructure/kurs", locale),
      label: nextHref ? (locale === "de" ? "Weiter" : "Next") :
        (locale === "de" ? "Zum Kurs" : "Course hub"),
    },
  });
  const copy = getDataInfraCourseCopy(locale).reader;
  const isProjectCheckpoint = isCourseProjectCheckpointLesson(
    "data-infrastructure",
    lesson.id,
  );

  return (
    <LessonShell
      readerBar={reader.bar}
      contentRef={reader.contentRef}
      navOpen={navOpen}
      onNavOpenChange={setNavOpen}
      navLabel={copy.navLabel}
      openNavLabel={
        locale === "de" ? "Lektionsnavigation öffnen" : "Open lesson navigation"
      }
      closeNavLabel={
        locale === "de"
          ? "Lektionsnavigation schließen"
          : "Close lesson navigation"
      }
      collapseNavLabel={
        locale === "de"
          ? "Lektionsnavigation einklappen"
          : "Collapse lesson navigation"
      }
      expandNavLabel={
        locale === "de"
          ? "Lektionsnavigation ausklappen"
          : "Expand lesson navigation"
      }
      sidebar={
        <DataInfraLessonSidebar
          locale={locale}
          lessons={navItems}
          tracks={tracks}
        />
      }
    >
      {isProjectCheckpoint ? (
        <div className="mb-10">
          <CourseProjectStudio
            courseSlug="data-infrastructure"
            lessonId={lesson.id}
            locale={locale}
            lessonContext={{
              title: lesson.title,
              objective: lesson.hook,
              keyConcepts: lesson.keyConcepts,
            }}
          />
        </div>
      ) : null}
      <LessonReference
        key={lesson.id}
        locale={locale}
        title={lesson.title}
        objective={lesson.hook}
        headingLevel={isProjectCheckpoint ? 2 : 1}
        objectiveRepeatedAbove={isProjectCheckpoint}
      >
        <DataInfraLessonReader
          locale={locale}
          lesson={lesson}
          totalLessons={totalLessons}
          prevHref={prevHref}
          nextHref={nextHref}
        />
      </LessonReference>
    </LessonShell>
  );
}

export default DataInfraLessonPage;
