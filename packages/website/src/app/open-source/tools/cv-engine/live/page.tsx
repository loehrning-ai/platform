import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { SITE_H1, SITE_LEAD, SITE_LINK } from "@/components/site/classes";
import { CvLive } from "@/features/open-source/components/cv-live/cv-live";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import { buildLocaleAlternates, localizeHref } from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { CV_LIVE_COPY } from "@/features/open-source/lib/cv-live/copy";
import {
  CV_LIVE_DATA,
  cvLiveDefaultChoice,
  cvLiveFontFaceCss,
  cvLiveState,
} from "@/features/open-source/lib/cv-live/live-data";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";

const PATH = "/open-source/tools/cv-engine/live";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = CV_LIVE_COPY[locale];
  const localizedPath = localizeHref(PATH, locale);
  const metadata = createPublicPageMetadata({
    title: copy.metaTitle,
    description: copy.description,
    path: localizedPath,
    locale,
  });
  return {
    ...metadata,
    alternates: {
      ...buildLocaleAlternates(PATH, contentLocalesForPath(PATH)),
      canonical: localizedPath,
    },
  };
}

/** The default state's body, read at build time from the public folder. */
function readInitialBody(lang: "de" | "en"): string {
  const key = cvLiveState(cvLiveDefaultChoice(lang)).body;
  const href = CV_LIVE_DATA.bodies[key].href;
  return readFileSync(join(process.cwd(), "public", href), "utf8");
}

export default async function CvEngineLivePage() {
  const locale = await getRequestLocale();
  const copy = CV_LIVE_COPY[locale];
  const lang = locale === "en" ? "en" : "de";

  return (
    <>
      {/* Chromium ignores @font-face inside a shadow root, so the page's
          fonts are declared here, on the document. */}
      <style>{cvLiveFontFaceCss()}</style>
      <CvLive locale={locale} initialBody={readInitialBody(lang)}>
        <Link
          href={localizeHref("/open-source/tools/cv-engine", locale)}
          className={SITE_LINK}
        >
          {copy.back}
        </Link>
        <h1 className={`${SITE_H1} mt-3 lg:text-[3.5rem]`}>{copy.title}</h1>
        <p className={`${SITE_LEAD} mt-4 max-w-[46ch]`}>{copy.lead}</p>
      </CvLive>
    </>
  );
}
