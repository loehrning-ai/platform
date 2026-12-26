import type { Metadata } from "next";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import { buildLocaleAlternates, localizeHref, type Locale } from "@/lib/i18n/locale";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";
import { TOOLS_PAGE_COPY } from "./page-copy";

/** Metadata of a page under /werkzeuge. `path` is the German path. */
export function toolsPageMetadata(
  page: keyof typeof TOOLS_PAGE_COPY,
  path: string,
  locale: Locale,
): Metadata {
  const canonical = localizeHref(path, locale);
  return {
    ...createPublicPageMetadata({ ...TOOLS_PAGE_COPY[page][locale], path: canonical, locale }),
    alternates: { ...buildLocaleAlternates(path, contentLocalesForPath(path)), canonical },
  };
}
