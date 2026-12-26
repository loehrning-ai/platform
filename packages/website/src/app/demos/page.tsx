import type { Metadata } from "next";
import Link from "next/link";
import "@/features/workshops/demos/components/hub/demo-tile.css";
import "@/features/workshops/demos/components/hub/tile-scenes.css";
import { DemoTile, type TileSpan } from "@/features/workshops/demos/components/hub/demo-tile";
import { DemoTileStage } from "@/features/workshops/demos/components/hub/demo-tile-stage";
import { SITE_CONTAINER, SITE_H1, SITE_LEAD, SITE_LINK } from "@/components/site/classes";
import { getDemosForLocale } from "@/features/workshops/catalog/demos";
import { DEMOS_PAGE_COPY } from "@/features/workshops/demos/lib/demos-ui-copy";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import { buildLocaleAlternates, localizeHref } from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { JsonLd, ORG_ID, SITE_URL } from "@/lib/seo/json-ld";
import { defaultSocialImage } from "@/lib/seo/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const demos = getDemosForLocale(locale);
  const copy = DEMOS_PAGE_COPY[locale].metadata;
  const localizedPath = localizeHref("/demos", locale);
  const alternates = buildLocaleAlternates("/demos", contentLocalesForPath("/demos"));

  return {
    title: copy.title,
    description: copy.description(demos.length),
    robots: { index: true, follow: true },
    alternates: { ...alternates, canonical: localizedPath },
    openGraph: {
      title: `${copy.title} · loehrning.ai`,
      description: copy.openGraphDescription(demos.length),
      url: `${SITE_URL}${localizedPath}`,
      locale: locale === "de" ? "de_DE" : "en_GB",
      alternateLocale: [locale === "de" ? "en_GB" : "de_DE"],
      type: "website",
      images: [defaultSocialImage(locale)],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.openGraphDescription(demos.length),
      images: [defaultSocialImage(locale)],
    },
  };
}

/** The first demo has a row of its own, then a wide and a narrow picture change sides from row to row. */
function spanOf(index: number): TileSpan {
  if (index === 0) return "lead";
  return index % 4 === 1 || index % 4 === 0 ? "narrow" : "wide";
}

/**
 * The hub: what the demos are and what happens to pasted text, then every demo
 * as a large picture with the job it does, one sentence and the minutes.
 */
export default async function DemosPage() {
  const locale = await getRequestLocale();
  const demos = getDemosForLocale(locale);
  const copy = DEMOS_PAGE_COPY[locale];
  const localizedPath = localizeHref("/demos", locale);
  const inLanguage = locale === "de" ? "de-DE" : "en-GB";

  const jsonLd = {
    "@context": "https://schema.org" as const,
    "@graph": [
      {
        "@type": "CollectionPage",
        name: copy.metadata.title,
        description: copy.metadata.description(demos.length),
        url: `${SITE_URL}${localizedPath}`,
        inLanguage,
        publisher: { "@id": ORG_ID },
        hasPart: demos.map((demo) => ({
          "@type": "LearningResource",
          name: demo.title,
          description: demo.oneLiner,
          url: `${SITE_URL}${localizeHref(`/demos/${demo.slug}`, locale)}`,
          inLanguage,
          isAccessibleForFree: true,
          learningResourceType: "Interactive demo",
          timeRequired: `PT${demo.minutes}M`,
        })),
      },
    ],
  };

  const minutes = demos.map((demo) => demo.minutes);

  return (
    <>
      <JsonLd data={jsonLd} id="demos-jsonld" />

      <header className={`${SITE_CONTAINER} grid gap-x-16 gap-y-5 pb-8 pt-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pb-16 lg:pt-20`} data-demo-hub-head="">
        <h1 id="demos-title" className={`${SITE_H1} max-w-[14ch]`}>
          {copy.catalog.heading}
        </h1>
        <div className="max-w-[52ch] lg:pt-1">
          <p className={SITE_LEAD}>{copy.catalog.lede(Math.min(...minutes), Math.max(...minutes))}</p>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-muted-foreground text-pretty" data-demo-privacy="">
            {copy.catalog.privacy}
          </p>
        </div>
      </header>

      <section aria-labelledby="demo-list-heading" className={`${SITE_CONTAINER} pb-16 lg:pb-28`}>
        <h2 id="demo-list-heading" className="sr-only">
          {copy.catalog.listHeading}
        </h2>
        <DemoTileStage className="grid gap-x-8 gap-y-12 lg:grid-cols-12 lg:gap-y-20" label={copy.catalog.listHeading}>
          {demos.map((demo, index) => (
            <DemoTile key={demo.slug} demo={demo} locale={locale} span={spanOf(index)} />
          ))}
        </DemoTileStage>
        <div className="mt-14 border-t border-foreground pt-6 lg:mt-24">
          <p className="max-w-[65ch] text-[1.0625rem] leading-relaxed text-pretty" data-demo-provenance="">
            {copy.catalog.provenance}
          </p>
          <Link href={localizeHref("/workshops", locale)} className={`${SITE_LINK} mt-2`}>
            {copy.catalog.toWorkshops}
          </Link>
        </div>
      </section>
    </>
  );
}
