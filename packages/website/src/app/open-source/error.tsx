"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H1,
  SITE_LEAD,
} from "@/components/site/classes";
import { localizeHref, parseLocalePathname } from "@/lib/i18n/locale";

const ERROR_COPY = {
  de: {
    title: "Die Seite konnte nicht geladen werden",
    body: "Lade sie noch einmal. Hilft das nicht, findest du alle Apps in der Übersicht.",
    retry: "Erneut laden",
    back: "Alle Apps",
  },
  en: {
    title: "The page could not be loaded",
    body: "Load it again. If that does not help, the overview lists all apps.",
    retry: "Reload",
    back: "All apps",
  },
} as const;

export default function OpenSourceError({ reset }: { reset: () => void }) {
  const locale = parseLocalePathname(usePathname()).locale;
  const copy = ERROR_COPY[locale];

  return (
    <section
      className={`${SITE_CONTAINER} py-14 lg:py-24`}
      aria-labelledby="open-source-error-title"
    >
      <h1 id="open-source-error-title" className={`${SITE_H1} max-w-[18ch]`}>
        {copy.title}
      </h1>
      <p className={`${SITE_LEAD} mt-5 max-w-[46ch] text-muted-foreground`}>
        {copy.body}
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className={SITE_BUTTON}>
          {copy.retry}
        </button>
        <Link
          href={localizeHref("/open-source", locale)}
          className={SITE_BUTTON_QUIET}
        >
          {copy.back}
        </Link>
      </div>
    </section>
  );
}
