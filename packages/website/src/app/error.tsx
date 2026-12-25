"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SITE_BUTTON,
  SITE_CONTAINER,
  SITE_H1,
  SITE_LEAD,
  SITE_LINK,
} from "@/components/site/classes";
import { cx } from "@/components/werk/cx";
import { localizeHref, parseLocalePathname } from "@/lib/i18n/locale";
import {
  reportClientBoundaryError,
  validatedNextDigest,
} from "@/lib/observability/client-boundary-error";
import { TIM_ENTITY } from "@/lib/seo/entity";

const COPY = {
  de: {
    title: "Die Seite konnte nicht geladen werden.",
    body: "Versuch es noch einmal. Klappt es wieder nicht, schreib mir bitte kurz.",
    errorId: "Fehler-ID",
    retry: "Erneut laden",
    home: "Zur Startseite",
    report: "Fehler melden",
  },
  en: {
    title: "The page could not be loaded.",
    body: "Please try again. If it still does not work, send me a short note.",
    errorId: "Error ID",
    retry: "Retry",
    home: "Back to home",
    report: "Report the error",
  },
} as const;

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const locale = parseLocalePathname(usePathname()).locale;
  const copy = COPY[locale];
  const digest = validatedNextDigest(error);
  // The ID goes into the subject, so the mail can be matched to the report.
  const subject = digest
    ? `?subject=${encodeURIComponent(`${copy.errorId}: ${digest}`)}`
    : "";

  useEffect(() => {
    reportClientBoundaryError("app-root", error);
  }, [error]);

  return (
    <div
      className={cx(
        SITE_CONTAINER,
        "min-h-[60vh] pb-16 pt-10 lg:pb-28 lg:pt-20",
      )}
    >
      <h1 className={cx(SITE_H1, "max-w-[18ch]")}>{copy.title}</h1>
      <p className={cx(SITE_LEAD, "mt-6 max-w-[52ch] text-muted-foreground")}>
        {copy.body}
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
        <button type="button" onClick={() => reset()} className={SITE_BUTTON}>
          {copy.retry}
        </button>
        <Link href={localizeHref("/", locale)} className={SITE_LINK}>
          {copy.home}
        </Link>
        <a href={`mailto:${TIM_ENTITY.email}${subject}`} className={SITE_LINK}>
          {copy.report}
        </a>
      </div>
      {digest && (
        <p className="mt-10 text-[0.9375rem] text-muted-foreground">
          {copy.errorId}: {digest}
        </p>
      )}
    </div>
  );
}
