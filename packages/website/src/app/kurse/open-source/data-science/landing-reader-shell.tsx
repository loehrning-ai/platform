"use client";

import {
  useEffect,
  useState,
  type JSX,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { LessonShell } from "@/features/courses/components/lesson-shell";
import { DsChapterSidebar } from "@/features/courses/data-science/components/ds-chapter-sidebar";
import { isInteractiveShortcutTarget } from "@/lib/a11y/keyboard-shortcuts";
import { getDataScienceCourseCopy } from "@/features/courses/data-science/lib/course-copy";
import { DS_FONT_VARIABLES } from "@/features/courses/data-science/lib/fonts";
import { dsChapterHref } from "@/features/courses/data-science/lib/routes";
import type { ChapterMeta } from "@/features/courses/data-science/lib/types";
import type { Locale } from "@/lib/i18n/locale";
import "@/features/courses/data-science/components/ds-v8-scope.css";

interface DataScienceLandingReaderShellProps {
  readonly locale: Locale;
  readonly chapters: readonly ChapterMeta[];
  readonly children: ReactNode;
}

/**
 * Landing-only reader chrome. The numbered chapter reader mounts the project
 * studio immediately because the learner has selected a canonical lesson.
 * The noncanonical landing keeps the same desktop rail but does not mount a
 * second project surface. Its authored overview already contains the course
 * map and interactive loop; the first canonical checkpoint owns project state.
 *
 * Below lg the landing is a marketing page, not a reader: it stays out of
 * reader focus mode, so the site tab bar remains and no reader bar or drawer
 * control repeats the chapter list the overview already shows.
 */
export function DataScienceLandingReaderShell({
  locale,
  chapters,
  children,
}: DataScienceLandingReaderShellProps): JSX.Element {
  const router = useRouter();
  const [navOpen, setNavOpen] = useState(false);
  const copy = getDataScienceCourseCopy(locale).reader;
  const overview = chapters[0];
  const next = chapters[1];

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
      if (event.key === "ArrowRight" && next) {
        event.preventDefault();
        router.push(dsChapterHref(next.id, locale));
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [locale, next, router]);

  if (!overview || overview.id !== "home") {
    throw new Error("Data Science landing shell is missing its overview.");
  }

  return (
    <div className={`ds-v8-scope ${DS_FONT_VARIABLES}`}>
      <LessonShell
        readerFocus={false}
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
            activeId="home"
            locale={locale}
            chapters={chapters}
            onNavigate={() => setNavOpen(false)}
          />
        }
      >
        {children}
      </LessonShell>
    </div>
  );
}
