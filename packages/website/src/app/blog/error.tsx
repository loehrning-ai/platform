"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H1,
  SITE_LEAD,
} from "@/components/site/classes";
import { localizeHref, parseLocalePathname } from "@/lib/i18n/locale";
import { reportClientBoundaryError } from "@/lib/observability/client-boundary-error";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const locale = parseLocalePathname(usePathname()).locale;
  const copy =
    locale === "en"
      ? {
          title: "The blog could not be loaded.",
          body: "Reload the page or go back home.",
          retry: "Reload",
          home: "Back to home",
        }
      : {
          title: "Der Blog konnte nicht geladen werden.",
          body: "Lade die Seite neu oder geh zur Startseite.",
          retry: "Erneut laden",
          home: "Zur Startseite",
        };
  useEffect(() => {
    reportClientBoundaryError("app-blog", error);
  }, [error]);

  return (
    <div className={`${SITE_CONTAINER} pb-20 pt-10 lg:pb-28 lg:pt-20`}>
      <h1 className={`${SITE_H1} max-w-[18ch]`}>{copy.title}</h1>
      <p className={`${SITE_LEAD} mt-6 max-w-[52ch] text-muted-foreground`}>
        {copy.body}
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <button type="button" onClick={() => reset()} className={SITE_BUTTON}>
          {copy.retry}
        </button>
        <Link href={localizeHref("/", locale)} className={SITE_BUTTON_QUIET}>
          {copy.home}
        </Link>
      </div>
    </div>
  );
}
