"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { GLOBAL_NAVIGATION_COPY } from "@/lib/i18n/global-copy";
import { localizeHref } from "@/lib/i18n/locale";
import { URL_STATE_CHANGE_EVENT } from "@/lib/navigation/url-state";
import { useLocale } from "./locale-context";

interface LanguageSwitchProps {
  readonly className?: string;
}

interface SwitchLinksProps extends LanguageSwitchProps {
  readonly locale: ReturnType<typeof useLocale>;
  readonly pathname: string;
  readonly suffix: string;
}

/**
 * DE and EN side by side. The current language is underlined, so the state
 * never rests on colour alone (aria-current carries it for assistive
 * technology). Each link is a full 44px target.
 */
function SwitchLinks({
  className,
  locale,
  pathname,
  suffix,
}: SwitchLinksProps) {
  const copy = GLOBAL_NAVIGATION_COPY[locale];

  return (
    <div
      role="group"
      aria-label={copy.language}
      data-language-switch
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center",
        className,
      )}
    >
      {(["de", "en"] as const).map((targetLocale) => {
        const active = targetLocale === locale;
        const label = targetLocale === "de" ? copy.german : copy.english;
        const actionLabel =
          targetLocale === "de" ? copy.switchToGerman : copy.switchToEnglish;
        return (
          // Locale is resolved in the root Server Component. A full document
          // navigation guarantees that every locale-scoped server component
          // and provider is reconstructed from the destination URL.
          <a
            key={targetLocale}
            href={`${localizeHref(pathname, targetLocale)}${suffix}`}
            aria-current={active ? "page" : undefined}
            // The accessible name starts with the visible "DE"/"EN", so
            // speech input can target the link by what it shows.
            aria-label={
              active
                ? `${targetLocale.toUpperCase()}, ${label}, ${copy.language}`
                : actionLabel
            }
            hrefLang={targetLocale}
            className={cn(
              // inset-ring, never ring-inset: with the --color-inset theme
              // token, Tailwind v4 also reads `ring-inset` as a ring colour
              // and it wins over the intended one.
              "inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 text-base underline-offset-[6px] outline-none transition-colors duration-150 focus-visible:inset-ring-2 focus-visible:inset-ring-brand-orange motion-reduce:transition-none",
              active
                ? "font-bold text-foreground underline decoration-2"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {targetLocale.toUpperCase()}
          </a>
        );
      })}
    </div>
  );
}

export function LanguageSwitch({ className }: LanguageSwitchProps) {
  const locale = useLocale();
  const pathname = usePathname() ?? "/";
  const [suffix, setSuffix] = useState("");

  useEffect(() => {
    const updateSuffix = () => {
      setSuffix(`${window.location.search}${window.location.hash}`);
    };
    updateSuffix();
    window.addEventListener("hashchange", updateSuffix);
    window.addEventListener("popstate", updateSuffix);
    window.addEventListener(URL_STATE_CHANGE_EVENT, updateSuffix);
    return () => {
      window.removeEventListener("hashchange", updateSuffix);
      window.removeEventListener("popstate", updateSuffix);
      window.removeEventListener(URL_STATE_CHANGE_EVENT, updateSuffix);
    };
  }, [pathname]);

  // The server and first client render use the same two concrete anchors.
  // Query and fragment state only update their href attributes after hydration;
  // no Suspense fallback or template replacement can move the root cursor.
  return (
    <SwitchLinks
      className={className}
      locale={locale}
      pathname={pathname}
      suffix={suffix}
    />
  );
}
