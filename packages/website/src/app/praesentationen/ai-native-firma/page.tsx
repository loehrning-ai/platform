import type { Metadata } from "next";

import { DECK } from "@/features/courses/ai-native-firma/program";
import { SLIDES } from "@/features/presentations/ai-native-firma/slides";
import { Deck } from "@/features/presentations/components/deck";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import { buildLocaleAlternates, localizeHref } from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { JsonLd, SITE_URL } from "@/lib/seo/json-ld";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const localizedPath = localizeHref(DECK.href, locale);
  return {
    ...createPublicPageMetadata({ title: DECK.title[locale], description: DECK.description[locale], path: localizedPath, locale }),
    alternates: {
      ...buildLocaleAlternates(DECK.href, contentLocalesForPath(DECK.href)),
      canonical: localizedPath,
    },
  };
}

export default async function PresentationRoute() {
  const locale = await getRequestLocale();
  return (
    <>
      <JsonLd
        id="praesentation-jsonld"
        data={{
          "@context": "https://schema.org",
          "@type": "PresentationDigitalDocument",
          name: DECK.title[locale],
          description: DECK.description[locale],
          url: `${SITE_URL}${localizeHref(DECK.href, locale)}`,
          inLanguage: locale,
          isAccessibleForFree: true,
        }}
      />
      <h1 className="sr-only">{DECK.title[locale]}</h1>
      <Deck id="ai-native-firma" slides={SLIDES} scene="vortrag" locale={locale} />
    </>
  );
}
