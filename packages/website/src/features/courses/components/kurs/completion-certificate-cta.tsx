"use client";

import { useEffect, useState, type JSX } from "react";
import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";
import { getCourseConfig } from "@/features/courses/core/config";
import { isCertificateEligible } from "@/features/courses/core/progress";
import type { CourseSlug } from "@/features/courses/core/types";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import {
  getLearningOwnerContext,
  subscribeLearningOwner,
} from "@/features/courses/progress/lib/browser-learning-storage";
import { subscribe } from "@/features/courses/progress/lib/store";
import { cn } from "@/lib/utils";

interface CompletionCertificateCtaProps {
  readonly courseSlug: CourseSlug;
  readonly className?: string;
  readonly locale?: Locale;
}

/**
 * Completion-only certificate pathway for courses without a final quiz.
 *
 * The CTA is deliberately absent until the browser learning owner is known
 * and the canonical progress helper confirms eligibility. This is navigation,
 * not authorization: CertificatePage independently repeats the eligibility
 * check before it renders or generates a PDF.
 */
export function CompletionCertificateCta({
  courseSlug,
  className,
  locale,
}: CompletionCertificateCtaProps): JSX.Element | null {
  const config = getCourseConfig(courseSlug, locale);
  const [eligible, setEligible] = useState(false);

  useEffect(() => {
    const unsubscribeOwner = subscribeLearningOwner(() => {
      // Drop the previous owner's result before the store changes namespace.
      // The matching progress emission evaluates the new owner.
      setEligible(false);
    });
    const unsubscribeProgress = subscribe(() => {
      setEligible(
        getLearningOwnerContext().kind !== "unknown" &&
          isCertificateEligible(courseSlug),
      );
    });
    return () => {
      unsubscribeOwner();
      unsubscribeProgress();
    };
  }, [courseSlug]);

  if (!eligible) return null;

  const isGerman = config.language === "de";

  const certificateHref = locale
    ? localizeHref(`${config.coursePath}/zertifikat`, locale)
    : `${config.coursePath}/zertifikat`;
  const headingId = `completion-certificate-${courseSlug}-heading`;

  return (
    <section
      className={cn(
        "border-t-2 border-foreground pt-5",
        className,
      )}
      aria-labelledby={headingId}
      data-certificate-cta={courseSlug}
    >
      <p className="text-label text-muted-foreground">
        <GraduationCap
          className="mr-1.5 inline h-3.5 w-3.5"
          aria-hidden="true"
        />
        {isGerman ? "Kurs abgeschlossen" : "Course complete"}
      </p>
      <h2
        id={headingId}
        className="mt-2 text-fluid-h3 font-bold text-foreground"
      >
        {isGerman
          ? `${config.recordNoun.possessive} ist bereit.`
          : `Your ${config.recordNoun.label.toLowerCase()} is ready.`}
      </h2>
      <Link
        href={certificateHref}
        className="mt-4 inline-flex min-h-11 max-w-full items-center gap-2 break-words bg-brand-cobalt px-5 py-3 text-left text-[0.9375rem] font-semibold text-paper transition-colors duration-[120ms] hover:bg-[#1e3790] motion-reduce:transition-none"
      >
        {isGerman
          ? `${config.recordNoun.label} öffnen`
          : `Open ${config.recordNoun.label}`}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );
}

export default CompletionCertificateCta;
