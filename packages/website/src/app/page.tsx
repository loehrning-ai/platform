import type { Metadata } from "next";
import { HeroSection } from "@/components/home/hero";
import { MobileRails } from "@/components/home/mobile-rails";
import { RouteSection } from "@/components/home/route-section";
import { Workflow } from "@/components/home/workflow";
import { HOME_COPY } from "@/components/home/home-copy";
import { HOME_CONTAINER } from "@/components/home/home-container";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import { buildLocaleAlternates, localizeHref } from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";

// Next applies a layout's title template to its CHILD segments, not to the
// segment that declares it. The root layout owns "%s | loehrning.ai", so "/en"
// gets the suffix one segment deeper while "/" would render bare — every other
// route on the site is suffixed. Set the document title absolutely here so the
// homepage matches, without double-suffixing the OpenGraph title below.
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = HOME_COPY[locale].metadata;
  const localizedPath = localizeHref("/", locale);
  const metadata = createPublicPageMetadata({
    title: copy.title,
    description: copy.description,
    path: localizedPath,
    locale,
    documentTitle: { absolute: `${copy.title} | loehrning.ai` },
    hasRouteCard: true,
  });
  const localeAlternates = buildLocaleAlternates(
    "/",
    contentLocalesForPath("/"),
  );

  return {
    ...metadata,
    alternates: {
      ...localeAlternates,
      canonical: localizedPath,
    },
    openGraph: metadata.openGraph
      ? {
          ...metadata.openGraph,
          locale: locale === "de" ? "de_DE" : "en_GB",
        }
      : metadata.openGraph,
  };
}

export default async function HomePage() {
  const locale = await getRequestLocale();

  return (
    <>
      {/* 1. Hero and route: the promise and the four courses in one grid.
             The plates sit beside the hero from lg and under it on a phone;
             the DOM is the same at every width. */}
      <div className={`home-stage ${HOME_CONTAINER}`}>
        <HeroSection locale={locale} />
        <RouteSection locale={locale} />
      </div>

      {/* 2. Weiter gehen: the rest of the platform. #alles is the target of
             the hero's "Lieber stöbern" link. */}
      <div id="alles" className="scroll-mt-24">
        {/* Companion shell only (below lg): the applied examples and the
            learning books as horizontal rails. */}
        <MobileRails locale={locale} />

        {/* Ressourcen and the account band. */}
        <Workflow locale={locale} />
      </div>
    </>
  );
}
