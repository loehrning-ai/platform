"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import { LessonShell } from "@/features/courses/components/lesson-shell";
import { useLessonReaderBar } from "@/features/courses/components/use-lesson-reader-bar";
import { LessonReference } from "@/features/courses/components/lesson-reference";
import { CourseProjectStudio } from "@/features/courses/projects/components/course-project-studio";
import { isCourseProjectCheckpointLesson } from "@/features/courses/projects/lib/checkpoint-selector";
import { DefChapterSidebar } from "@/features/courses/data-engineering-fundamentals/components/def-chapter-sidebar";
import { getDataEngineeringFundamentalsCourseCopy } from "@/features/courses/data-engineering-fundamentals/lib/course-copy";
import {
  isDefChapterId,
  type ChapterMeta,
} from "@/features/courses/data-engineering-fundamentals/lib/types";
import { isInteractiveShortcutTarget } from "@/lib/a11y/keyboard-shortcuts";
import type { Locale } from "@/lib/i18n/locale";
import { technicalCourseHref } from "@/features/courses/technical/routes";
import { getMotionAwareScrollBehavior } from "@/lib/animation-policy";
import "@/features/courses/data-engineering-fundamentals/components/de-course.css";

export function DefChapterLayoutClient({
  children,
  locale,
  chapters,
}: {
  readonly children: ReactNode;
  readonly locale: Locale;
  readonly chapters: readonly ChapterMeta[];
}) {
  const params = useParams<{ chapterId: string }>();
  const router = useRouter();
  const [navOpen, setNavOpen] = useState(false);
  const copy = getDataEngineeringFundamentalsCourseCopy(locale).reader;

  const currentId = isDefChapterId(params.chapterId) ? params.chapterId : null;
  const currentIndex = chapters.findIndex(
    (chapter) => chapter.id === (currentId ?? "home"),
  );
  const missionChapter = chapters.find(
    (chapter) => chapter.id === (currentId ?? "home"),
  );
  const projectLessonId = currentId ?? "home";
  const isProjectCheckpoint =
    missionChapter !== undefined &&
    isCourseProjectCheckpointLesson(
      "data-engineering-fundamentals",
      projectLessonId,
    );
  const prev = currentIndex > 0 ? chapters[currentIndex - 1] : null;
  const next =
    currentIndex >= 0 && currentIndex < chapters.length - 1
      ? chapters[currentIndex + 1]
      : null;
  const reader = useLessonReaderBar({
    courseSlug: "data-engineering-fundamentals", lessonId: projectLessonId,
    ordinal: chapters.findIndex((chapter) => chapter.id === projectLessonId) + 1,
    total: chapters.length, locale,
    next: {
      kind: "link",
      href: next ? technicalCourseHref("data-engineering-fundamentals", locale, {
        kind: "chapter", chapterId: next.id,
      }) : technicalCourseHref("data-engineering-fundamentals", locale, { kind: "landing" }),
      label: next ? (locale === "de" ? "Weiter" : "Next") :
        (locale === "de" ? "Zum Kurs" : "Course hub"),
    },
  });

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        isInteractiveShortcutTarget(event.target)
      ) {
        return;
      }
      if (event.key === "ArrowLeft" && prev) {
        event.preventDefault();
        router.push(
          technicalCourseHref("data-engineering-fundamentals", locale, {
            kind: "chapter",
            chapterId: prev.id,
          }),
        );
      } else if (event.key === "ArrowRight" && next) {
        event.preventDefault();
        router.push(
          technicalCourseHref("data-engineering-fundamentals", locale, {
            kind: "chapter",
            chapterId: next.id,
          }),
        );
      } else if (event.key === "j") {
        window.scrollBy({
          top: 120,
          behavior: getMotionAwareScrollBehavior(),
        });
      } else if (event.key === "k") {
        window.scrollBy({
          top: -120,
          behavior: getMotionAwareScrollBehavior(),
        });
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [locale, next, prev, router]);

  return (
    <div className="de-course min-w-0">
      <LessonShell
        readerBar={reader.bar}
        contentRef={reader.contentRef}
        navOpen={navOpen}
        onNavOpenChange={setNavOpen}
        navLabel={copy.navLabel}
        navId="def-mobile-chapter-nav"
        openNavLabel={copy.openNavLabel}
        closeNavLabel={copy.closeNavLabel}
        collapseNavLabel={
          locale === "de"
            ? "Kapitelnavigation einklappen"
            : "Collapse chapter navigation"
        }
        expandNavLabel={
          locale === "de"
            ? "Kapitelnavigation ausklappen"
            : "Expand chapter navigation"
        }
        sidebar={
          <DefChapterSidebar
            activeId={currentId}
            locale={locale}
            chapters={chapters}
            onNavigate={() => setNavOpen(false)}
          />
        }
      >
        {missionChapter && isProjectCheckpoint ? (
          <div className="mb-10">
            <CourseProjectStudio
              courseSlug="data-engineering-fundamentals"
              lessonId={projectLessonId}
              locale={locale}
              lessonContext={{
                title: missionChapter.title,
                objective: missionChapter.subtitle,
              }}
            />
          </div>
        ) : null}
        <LessonReference
          key={projectLessonId}
          locale={locale}
          title={missionChapter?.title ?? copy.navLabel}
          objective={missionChapter?.subtitle}
          headingLevel={isProjectCheckpoint ? 2 : 1}
        >
          {children}
        </LessonReference>
      </LessonShell>
    </div>
  );
}
