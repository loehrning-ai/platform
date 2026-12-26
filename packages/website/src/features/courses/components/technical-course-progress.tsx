"use client";

import { useEffect, useState, type JSX } from "react";
import Link from "next/link";
import { SITE_LINK } from "@/components/site/classes";
import type { CourseSlug } from "@/features/courses/core/types";
import {
  getCompletedLessonsCount,
  getEvidenceBackedCompletedLessonIds,
  getOverallProgress,
  subscribe,
} from "@/features/courses/progress/lib";
import type { Locale } from "@/lib/i18n/locale";

interface TechnicalCourseProgressBarProps {
  readonly courseSlug: CourseSlug;
  readonly totalLessons: number;
  readonly label: string;
  readonly unitLabel: string;
}

/** A lesson or chapter that counts towards the course, with its page. */
export interface TechnicalCourseUnit {
  readonly id: string;
  readonly title: string;
  readonly href: string;
}

const COPY: Readonly<
  Record<
    Locale,
    {
      readonly resume: (title: string) => string;
      readonly done: string;
      readonly partlyDone: (done: number, total: number) => string;
    }
  >
> = {
  de: {
    resume: (title) => `Weiterlesen: ${title}`,
    done: "Erledigt",
    partlyDone: (done, total) => `${done} von ${total} Lektionen erledigt`,
  },
  en: {
    resume: (title) => `Continue reading: ${title}`,
    done: "Done",
    partlyDone: (done, total) => `${done} of ${total} lessons done`,
  },
};

export function TechnicalCourseProgressBar({
  courseSlug,
  totalLessons,
  label,
  unitLabel,
}: TechnicalCourseProgressBarProps): JSX.Element | null {
  const [done, setDone] = useState(0);
  const [percentage, setPercentage] = useState(0);

  useEffect(
    () =>
      subscribe(() => {
        setDone(getCompletedLessonsCount(courseSlug));
        setPercentage(getOverallProgress(courseSlug, totalLessons));
      }),
    [courseSlug, totalLessons],
  );

  // A visitor with no recorded lesson gets no empty "0 / 18" bar in the head.
  // The server and first client render both start at 0, so the bar appears
  // only after stored progress is read: hydration-safe.
  if (done === 0) return null;

  // Inside a coloured band the bar takes the band's ink and line colours.
  return (
    <div>
      <p className="text-[1.0625rem] leading-snug">
        {done} / {totalLessons} {unitLabel}
      </p>
      <div
        className="mt-2 h-1.5 overflow-hidden bg-[var(--day-line,var(--color-border))]"
        role="progressbar"
        aria-label={label}
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full bg-[var(--day-ink,var(--color-foreground))] transition-[width] motion-reduce:transition-none"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function useCompletedUnits(courseSlug: CourseSlug): ReadonlySet<string> {
  const [completed, setCompleted] = useState<ReadonlySet<string>>(new Set());
  useEffect(
    () =>
      subscribe(() => {
        setCompleted(getEvidenceBackedCompletedLessonIds(courseSlug));
      }),
    [courseSlug],
  );
  return completed;
}

/**
 * The link back into the course: the first unit in the course's order that is
 * not finished, or the end of the course once all of them are. Nothing shows
 * before the first unit is finished.
 */
export function TechnicalCourseResume({
  courseSlug,
  locale,
  units,
  finish,
}: {
  readonly courseSlug: CourseSlug;
  readonly locale: Locale;
  readonly units: readonly TechnicalCourseUnit[];
  readonly finish: { readonly href: string; readonly label: string };
}): JSX.Element | null {
  const completed = useCompletedUnits(courseSlug);
  if (completed.size === 0) return null;
  const next = units.find((unit) => !completed.has(unit.id));
  return (
    <Link
      href={next?.href ?? finish.href}
      prefetch={false}
      className={`${SITE_LINK} mt-2`}
    >
      {next ? COPY[locale].resume(next.title) : finish.label}
    </Link>
  );
}

/** The reader's own mark on a row of the chapter list. */
export function TechnicalCourseRowStatus({
  courseSlug,
  locale,
  unitIds,
}: {
  readonly courseSlug: CourseSlug;
  readonly locale: Locale;
  readonly unitIds: readonly string[];
}): JSX.Element | null {
  const completed = useCompletedUnits(courseSlug);
  const done = unitIds.filter((id) => completed.has(id)).length;
  if (done === 0) return null;
  return (
    <p className="mt-1 font-bold text-foreground">
      {done === unitIds.length
        ? COPY[locale].done
        : COPY[locale].partlyDone(done, unitIds.length)}
    </p>
  );
}
