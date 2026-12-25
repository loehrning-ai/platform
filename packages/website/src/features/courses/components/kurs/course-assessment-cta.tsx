"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { m } from "framer-motion";
import { Award, GraduationCap, LockKeyhole, Trophy } from "lucide-react";
import { EASE_OUT_EXPO } from "@/features/courses/components/animations";
import { getCourseConfig } from "@/features/courses/core/config";
import type { CourseSlug } from "@/features/courses/core/types";
import {
  CANONICAL_LESSON_IDS,
  completedCanonicalLessonCount,
  isCourseCompletionEarned,
  isCourseFullyCompleted,
} from "@/features/courses/catalog/completion";
import { hasAppliedProjectCompletion } from "@/features/courses/projects/lib/identity";
import {
  getLearningOwnerContext,
  subscribeLearningOwner,
} from "@/features/courses/progress/lib/browser-learning-storage";
import { subscribe } from "@/features/courses/progress/lib/store";
import type { UnifiedProgress } from "@/features/courses/progress/lib/types";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n/locale";
import { localizeHref } from "@/lib/i18n/locale";
import { MotionProvider } from "@/components/motion-provider";

interface CourseAssessmentCtaProps {
  readonly courseSlug: CourseSlug;
  readonly className?: string;
  readonly locale?: Locale;
  /**
   * "app" renders the course-app card used inside the Grundlagen course
   * hubs; the default keeps the Werkzeichnung band for other readers.
   */
  readonly look?: "werk" | "app";
}

interface AssessmentProgress {
  readonly completedLessons: number;
  readonly courseCompleted: boolean;
  readonly quizPassed: boolean;
  readonly certificateEligible: boolean;
  readonly projectCompleted: boolean;
  readonly legacyCapstoneSubmitted: boolean;
}

interface AssessmentCopy {
  readonly eyebrow: string;
  readonly heading: (recordLabel: string) => string;
  readonly loading: string;
  readonly details: (
    questions: number,
    passPercentage: number,
    minutes: number,
  ) => string;
  readonly progress: (completed: number, total: number) => string;
  readonly locked: (total: number) => string;
  readonly ready: (total: number) => string;
  readonly passed: (recordPossessive: string) => string;
  readonly projectEligible: (recordPossessive: string) => string;
  readonly legacyCapstoneEligible: (recordPossessive: string) => string;
  readonly localRecordNotice: string;
  readonly lockedLabel: string;
  readonly startQuiz: string;
  readonly retakeQuiz: string;
  readonly downloadRecord: (recordLabel: string) => string;
}

const ASSESSMENT_COPY: Readonly<Record<"de" | "en", AssessmentCopy>> = {
  de: {
    eyebrow: "Abschluss",
    heading: (recordLabel) => `Abschlussquiz und ${recordLabel}`,
    loading: "Fortschritt wird geprüft…",
    details: (questions, passPercentage, minutes) =>
      `${questions} Fragen · ${passPercentage}% zum Bestehen · ${minutes} Minuten`,
    progress: (completed, total) =>
      `${completed} von ${total} Lektionen abgeschlossen`,
    locked: (total) =>
      `Schließe alle ${total} Lektionen ab, um das Quiz freizuschalten.`,
    ready: () => "Das Abschlussquiz ist freigeschaltet.",
    passed: (recordPossessive) =>
      `Bestanden. ${recordPossessive} steht zum Download bereit.`,
    projectEligible: (recordPossessive) =>
      `Alle Lektionen und das angewandte Projekt sind abgeschlossen, doch das lokal gespeicherte Projekt ist kein serverbestätigter Abschlussnachweis. ${recordPossessive} schaltest du mit dem bestandenen Quiz frei.`,
    legacyCapstoneEligible: (recordPossessive) =>
      `Alle Lektionen und deine frühere Capstone-Selbstprüfung sind abgeschlossen, doch die Selbstprüfung verifiziert das neue angewandte Projekt nicht. ${recordPossessive} bleibt abrufbar.`,
    localRecordNotice:
      "Die PDF entsteht lokal, ist nicht servergeprüft und kein akkreditierter Abschluss.",
    lockedLabel: "Quiz gesperrt",
    startQuiz: "Quiz starten",
    retakeQuiz: "Quiz wiederholen",
    downloadRecord: (recordLabel) => `${recordLabel} herunterladen`,
  },
  en: {
    eyebrow: "Final assessment",
    heading: (recordLabel) => `Final quiz and ${recordLabel}`,
    loading: "Checking course progress…",
    details: (questions, passPercentage, minutes) =>
      `${questions} questions · ${passPercentage}% to pass · ${minutes} minutes`,
    progress: (completed, total) => `${completed} of ${total} lessons complete`,
    locked: (total) => `Complete all ${total} lessons to unlock the quiz.`,
    ready: () => "The final quiz is unlocked.",
    passed: (recordPossessive) =>
      `Passed. ${recordPossessive} is ready to download.`,
    projectEligible: (recordPossessive) =>
      `Every lesson and the applied project are complete, but the locally stored project is not a server-attested completion record. ${recordPossessive} unlocks when you pass the quiz.`,
    legacyCapstoneEligible: (recordPossessive) =>
      `Every lesson and your earlier capstone self-review are complete, but the self-review does not verify the new applied project. ${recordPossessive} stays available.`,
    localRecordNotice:
      "The PDF is created locally, not server-verified and not an accredited qualification.",
    lockedLabel: "Quiz locked",
    startQuiz: "Start quiz",
    retakeQuiz: "Retake quiz",
    downloadRecord: (recordLabel) => `Download ${recordLabel}`,
  },
};

function deriveAssessmentProgress(
  progress: UnifiedProgress,
  courseSlug: CourseSlug,
): AssessmentProgress {
  const slice = progress.courses[courseSlug];
  return {
    completedLessons: completedCanonicalLessonCount(progress, courseSlug),
    courseCompleted: isCourseFullyCompleted(progress, courseSlug),
    quizPassed: slice?.workshopQuiz.passed === true,
    certificateEligible: isCourseCompletionEarned(progress, courseSlug),
    projectCompleted: hasAppliedProjectCompletion(progress, courseSlug),
    legacyCapstoneSubmitted:
      courseSlug === "ai-native" && slice?.capstoneSubmitted === true,
  };
}

/**
 * Shared final-assessment pathway for course hubs.
 *
 * No quiz link is rendered before browser progress resolves or while lessons
 * remain incomplete. This keeps the hub and the quiz route's access gate in
 * one contract: requirements first, then start, then retake/download.
 */
export function CourseAssessmentCta({
  courseSlug,
  className,
  locale,
  look = "werk",
}: CourseAssessmentCtaProps) {
  const app = look === "app";
  const config = getCourseConfig(courseSlug, locale);
  const copy = ASSESSMENT_COPY[config.language];
  const totalLessons = CANONICAL_LESSON_IDS[courseSlug].length;
  const quizHref = locale
    ? localizeHref(`${config.coursePath}/quiz`, locale)
    : `${config.coursePath}/quiz`;
  const certificateHref = locale
    ? localizeHref(`${config.coursePath}/zertifikat`, locale)
    : `${config.coursePath}/zertifikat`;
  const passPercentage = Math.round(config.workshopQuizPassThreshold * 100);
  const headingId = `course-assessment-${courseSlug}-heading`;
  const [progress, setProgress] = useState<AssessmentProgress | null>(null);

  useEffect(() => {
    const unsubscribeOwner = subscribeLearningOwner(() => {
      // Never show one owner's assessment state while the store switches
      // namespaces. The matching progress emission resolves the new owner.
      setProgress(null);
    });
    const unsubscribeProgress = subscribe((snapshot) => {
      if (getLearningOwnerContext().kind === "unknown") {
        setProgress(null);
        return;
      }
      setProgress(deriveAssessmentProgress(snapshot, courseSlug));
    });
    return () => {
      unsubscribeOwner();
      unsubscribeProgress();
    };
  }, [courseSlug]);

  let stateCopy = copy.loading;
  if (progress) {
    if (!progress.courseCompleted) {
      stateCopy = copy.locked(totalLessons);
    } else if (progress.quizPassed) {
      stateCopy = copy.passed(config.recordNoun.possessive);
    } else if (courseSlug === "ai-native" && progress.projectCompleted) {
      stateCopy = copy.projectEligible(config.recordNoun.possessive);
    } else if (
      courseSlug === "ai-native" &&
      progress.legacyCapstoneSubmitted &&
      progress.certificateEligible
    ) {
      stateCopy = copy.legacyCapstoneEligible(config.recordNoun.possessive);
    } else {
      stateCopy = copy.ready(totalLessons);
    }
  }

  return (
    <MotionProvider>
      <m.section
        id="final-assessment"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
        className={cn(
          app
            ? "course-app-hero relative scroll-mt-32 overflow-hidden rounded-[28px] border border-lab-line/80 p-5 shadow-lab sm:p-7"
            : "mt-12 scroll-mt-24 border-t-2 border-foreground pt-5",
          className,
        )}
        aria-labelledby={headingId}
        data-assessment-state={
          progress === null
            ? "loading"
            : progress.courseCompleted
              ? progress.quizPassed
                ? "passed"
                : progress.certificateEligible
                  ? "certificate-eligible"
                  : "ready"
              : "locked"
        }
      >
        <p
          className={
            app
              ? "inline-flex items-center gap-2 text-sm font-semibold text-lab-accent"
              : "text-label text-muted-foreground"
          }
        >
          <Award
            size={app ? 16 : 12}
            className={app ? undefined : "mr-1.5 inline"}
            aria-hidden="true"
          />
          {copy.eyebrow}
        </p>
        <h2
          id={headingId}
          className={
            app
              ? "mt-1 text-2xl font-bold leading-tight tracking-[-0.02em] text-foreground"
              : "mt-2 text-fluid-h2 font-bold text-foreground"
          }
        >
          {copy.heading(config.recordNoun.label)}
        </h2>
        <p className="mt-2 text-caption text-muted-foreground tabular-nums">
          {copy.details(
            config.workshopQuizQuestionCount,
            passPercentage,
            config.workshopQuizTimeLimitMinutes,
          )}
        </p>
        <p
          className="mt-3 max-w-[64ch] text-body text-muted-foreground"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {stateCopy}
        </p>

        {progress && (
          <p className="mt-2 text-caption text-muted-foreground tabular-nums">
            {copy.progress(progress.completedLessons, totalLessons)}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-4">
          {progress === null ? null : progress.courseCompleted ? (
            <>
              <Link
                href={quizHref}
                className={
                  app
                    ? "inline-flex min-h-11 max-w-full items-center gap-2 break-words rounded-full bg-lab-accent px-6 py-3 text-left text-[0.9375rem] font-semibold text-paper shadow-lab-sm transition-colors duration-[120ms] hover:bg-[#1f3a99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lab-accent focus-visible:ring-offset-2 motion-reduce:transition-none"
                    : "inline-flex min-h-11 max-w-full items-center gap-2 break-words bg-brand-cobalt px-5 py-3 text-left text-[0.9375rem] font-semibold text-paper transition-colors duration-[120ms] hover:bg-[#1e3790] motion-reduce:transition-none"
                }
              >
                <Trophy className="h-4 w-4" aria-hidden="true" />
                {progress.quizPassed ? copy.retakeQuiz : copy.startQuiz}
              </Link>

              {progress.certificateEligible && (
                <Link
                  href={certificateHref}
                  className={
                    app
                      ? "inline-flex min-h-11 items-center gap-2 rounded-full border border-border/70 bg-card px-5 py-3 text-[0.9375rem] font-semibold text-foreground transition-colors duration-[120ms] hover:bg-lab-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lab-accent focus-visible:ring-offset-2 motion-reduce:transition-none"
                      : "inline-flex min-h-11 items-center gap-2 border border-foreground bg-transparent px-5 py-3 text-[0.9375rem] font-semibold text-foreground transition-colors duration-[120ms] hover:bg-card-hover motion-reduce:transition-none"
                  }
                >
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                  {copy.downloadRecord(config.recordNoun.label)}
                </Link>
              )}
            </>
          ) : (
            <button
              type="button"
              disabled
              className={
                app
                  ? "inline-flex min-h-11 cursor-not-allowed items-center gap-2 rounded-full bg-paper px-5 py-3 text-[0.9375rem] font-semibold text-muted-foreground ring-1 ring-lab-line"
                  : "inline-flex min-h-11 cursor-not-allowed items-center gap-2 border border-dashed border-border bg-transparent px-5 py-3 text-[0.9375rem] font-semibold text-muted-foreground"
              }
            >
              <LockKeyhole className="h-4 w-4" aria-hidden="true" />
              {copy.lockedLabel}
            </button>
          )}
        </div>

        {progress?.certificateEligible && (
          <p className="mt-4 max-w-[64ch] text-caption text-muted-foreground">
            {copy.localRecordNotice}
          </p>
        )}
      </m.section>
    </MotionProvider>
  );
}
