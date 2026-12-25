"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LessonShell } from "@/features/courses/components/lesson-shell";
import { useLessonReaderBar } from "@/features/courses/components/use-lesson-reader-bar";
import { LessonReference } from "@/features/courses/components/lesson-reference";
import { CourseProjectStudio } from "@/features/courses/projects/components/course-project-studio";
import { isCourseProjectCheckpointLesson } from "@/features/courses/projects/lib/checkpoint-selector";
import { DsChapterSidebar } from "@/features/courses/data-science/components/ds-chapter-sidebar";
import { isInteractiveShortcutTarget } from "@/lib/a11y/keyboard-shortcuts";
import { getDataScienceCourseCopy } from "@/features/courses/data-science/lib/course-copy";
import type { ChapterMeta, DsChapterId } from "@/features/courses/data-science/lib/types";
import { dsChapterHref } from "@/features/courses/data-science/lib/routes";
import { DS_FONT_VARIABLES } from "@/features/courses/data-science/lib/fonts";
import type { Locale } from "@/lib/i18n/locale";
import "@/features/courses/data-science/components/ds-v8-scope.css";

// ─── DsReaderShell ─────────────────────────────────
//
// Reusable chrome for every reader route (the Overview at the course root
// AND every numbered [chapterSlug] route), built on the shared LessonShell
// instead of re-deriving App.js's vanilla-JS
// Sidebar/TopBar. A component, not a Next.js layout.tsx: the Overview
// lives at the course root (a sibling of [chapterSlug], not nested under
// it), so a shared layout.tsx file can't wrap both without also wrapping
// the certificate/verification routes (stage 13) that must NOT get this
// chrome. Ports 2 of the source's 2 global keyboard shortcuts —
// ArrowLeft/Right (prev/next chapter) — scoped to this component's mount
// lifetime so they never compete with any site-wide shortcut.

export interface DsReaderShellProps {
  readonly activeId: DsChapterId;
  readonly locale: Locale;
  readonly chapters: readonly ChapterMeta[];
  readonly children: ReactNode;
}

export function DsReaderShell({
  activeId,
  locale,
  chapters,
  children,
}: DsReaderShellProps) {
  const router = useRouter();
  const [navOpen, setNavOpen] = useState(false);

  const copy = getDataScienceCourseCopy(locale).reader;
  const currentIndex = chapters.findIndex((c) => c.id === activeId);
  const currentChapter = currentIndex >= 0 ? chapters[currentIndex] : null;
  const isProjectCheckpoint =
    currentChapter !== null &&
    isCourseProjectCheckpointLesson("data-science", activeId);
  const prev = currentIndex > 0 ? chapters[currentIndex - 1] : null;
  const next =
    currentIndex >= 0 && currentIndex < chapters.length - 1
      ? chapters[currentIndex + 1]
      : null;
  const reader = useLessonReaderBar({
    courseSlug: "data-science", lessonId: activeId,
    ordinal: chapters.filter((chapter) => chapter.id !== "home")
      .findIndex((chapter) => chapter.id === activeId) + 1,
    total: chapters.filter((chapter) => chapter.id !== "home").length, locale,
    next: {
      kind: "link", href: dsChapterHref(next?.id ?? "home", locale),
      label: next ? (locale === "de" ? "Weiter" : "Next") :
        (locale === "de" ? "Zum Kurs" : "Course hub"),
    },
  });

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (isInteractiveShortcutTarget(e.target)) return;
      if (e.key === "ArrowLeft" && prev) {
        e.preventDefault();
        router.push(dsChapterHref(prev.id, locale));
      } else if (e.key === "ArrowRight" && next) {
        e.preventDefault();
        router.push(dsChapterHref(next.id, locale));
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [locale, prev, next, router]);

  return (
    <div className={`ds-v8-scope ${DS_FONT_VARIABLES}`}>
      <LessonShell
        readerBar={activeId === "home" ? undefined : reader.bar}
        contentRef={reader.contentRef}
        navOpen={navOpen}
        onNavOpenChange={setNavOpen}
        navLabel={copy.navLabel}
        openNavLabel={
          locale === "de"
            ? "Kapitelnavigation öffnen"
            : "Open chapter navigation"
        }
        closeNavLabel={
          locale === "de"
            ? "Kapitelnavigation schließen"
            : "Close chapter navigation"
        }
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
          <DsChapterSidebar
            activeId={activeId}
            locale={locale}
            chapters={chapters}
            onNavigate={() => setNavOpen(false)}
          />
        }
      >
        {currentChapter && isProjectCheckpoint ? (
          <div className="mb-10">
            <CourseProjectStudio
              courseSlug="data-science"
              lessonId={activeId}
              locale={locale}
              lessonContext={{
                title: currentChapter.title,
                objective: currentChapter.subtitle,
              }}
            />
          </div>
        ) : null}
        <LessonReference
          key={activeId}
          locale={locale}
          title={currentChapter?.title ?? copy.navLabel}
          objective={currentChapter?.subtitle}
          headingLevel={isProjectCheckpoint ? 2 : 1}
          objectiveRepeatedAbove={isProjectCheckpoint}
        >
          {children}
        </LessonReference>
      </LessonShell>
    </div>
  );
}

export default DsReaderShell;
