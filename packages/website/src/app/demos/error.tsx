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
import { reportClientBoundaryError } from "@/lib/observability/client-boundary-error";
import { DEMOS_PAGE_COPY } from "@/features/workshops/demos/lib/demos-ui-copy";
import { localizeHref, parseLocalePathname } from "@/lib/i18n/locale";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname();
  const locale = parseLocalePathname(pathname).locale;
  const copy = DEMOS_PAGE_COPY[locale].errors;

  useEffect(() => {
    reportClientBoundaryError("demos-index", error);
  }, [error]);

  return (
    <div className={`${SITE_CONTAINER} pb-20 pt-10 lg:pb-28 lg:pt-20`}>
      <h1 className={`${SITE_H1} max-w-[18ch]`}>{copy.indexHeading}</h1>
      <p className={`${SITE_LEAD} mt-6 max-w-[52ch] text-muted-foreground`}>{copy.indexBody}</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <button type="button" onClick={() => reset()} className={SITE_BUTTON}>
          {copy.retry}
        </button>
        <Link href={localizeHref("/workshops", locale)} className={SITE_BUTTON_QUIET}>
          {copy.workshops}
        </Link>
      </div>
    </div>
  );
}
