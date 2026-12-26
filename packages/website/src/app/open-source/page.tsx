import type { Metadata } from "next";
import Link from "next/link";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import { buildLocaleAlternates, localizeHref } from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { OPEN_SOURCE_ARTIFACTS } from "@/features/open-source/lib/artifacts";
import {
  localizeOpenSourceArtifact,
  OPEN_SOURCE_PAGE_COPY,
} from "@/features/open-source/lib/display-copy";
import { JsonLd, SITE_URL, WEBSITE_ID } from "@/lib/seo/json-ld";
import { absoluteUrl, GITHUB_ORG } from "@/lib/seo/entity";
import { defaultSocialImage } from "@/lib/seo/page-metadata";
import { PageHead } from "@/components/site/page-head";
import { SITE_CONTAINER, SITE_H3 } from "@/components/site/classes";
import { ContentsTable } from "@/features/open-source/components/contents-table";
import { ToolWall, plateEntries } from "@/features/open-source/components/tool-plate";

const PLATFORM_REPOSITORY_URL = `${GITHUB_ORG.url}/platform`;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = OPEN_SOURCE_PAGE_COPY[locale].metadata;
  const localizedPath = localizeHref("/open-source", locale);

  return {
    title: copy.title,
    description: copy.description,
    alternates: {
      ...buildLocaleAlternates(
        "/open-source",
        contentLocalesForPath("/open-source"),
      ),
      canonical: localizedPath,
    },
    robots: { index: true, follow: true },
    openGraph: {
      title: `${copy.title} | loehrning.ai`,
      description: copy.socialDescription,
      url: absoluteUrl(localizedPath),
      locale: locale === "de" ? "de_DE" : "en_GB",
      type: "website",
      images: [defaultSocialImage(locale)],
    },
  };
}

function openSourceGraph(locale: "de" | "en") {
  const copy = OPEN_SOURCE_PAGE_COPY[locale];
  const pagePath = localizeHref("/open-source", locale);
  const pageUrl = absoluteUrl(pagePath);

  return {
    "@context": "https://schema.org" as const,
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: locale === "de" ? "Start" : "Home",
            item: locale === "de" ? SITE_URL : absoluteUrl("/en"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: copy.metadata.title,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "CollectionPage",
        name: copy.metadata.title,
        description: copy.metadata.description,
        url: pageUrl,
        inLanguage: locale === "de" ? "de-DE" : "en-GB",
        isPartOf: { "@id": WEBSITE_ID },
        hasPart: OPEN_SOURCE_ARTIFACTS.map((registryArtifact) => {
          const artifact = localizeOpenSourceArtifact(registryArtifact, locale);
          return {
            "@type":
              artifact.kind === "tool"
                ? "SoftwareApplication"
                : artifact.kind === "project"
                  ? "SoftwareSourceCode"
                  : "VideoObject",
            name: artifact.title,
            description: artifact.description,
            url: absoluteUrl(localizeHref(artifact.href, locale)),
            isAccessibleForFree: true,
            inLanguage: artifact.languageTag,
            license: absoluteUrl(artifact.license.href),
            codeRepository: artifact.source.href,
            version: artifact.source.revision,
            ...(artifact.kind === "video"
              ? {
                  contentUrl: absoluteUrl(artifact.watchHref),
                  thumbnailUrl: absoluteUrl(artifact.posterSrc),
                  duration: artifact.duration,
                  uploadDate: artifact.datePublished,
                  hasPart: [
                    {
                      "@type": "CreativeWork",
                      name: "Transcript",
                      url: absoluteUrl(artifact.transcriptHref),
                    },
                    {
                      "@type": "MediaObject",
                      name: "Captions",
                      contentUrl: absoluteUrl(artifact.captionsHref),
                    },
                  ],
                }
              : {}),
          };
        }),
      },
    ],
  };
}

export default async function OpenSourcePage() {
  const locale = await getRequestLocale();
  const copy = OPEN_SOURCE_PAGE_COPY[locale];
  const graph = openSourceGraph(locale);
  const software = OPEN_SOURCE_ARTIFACTS.filter(
    (artifact) => artifact.kind !== "video",
  );
  const entries = plateEntries(software);
  const { website } = copy;
  const link =
    "font-bold underline decoration-1 underline-offset-4 hover:decoration-[3px]";

  return (
    <>
      <JsonLd data={graph} id="open-source-jsonld" />
      <PageHead title={copy.title} lead={copy.introduction}>
        <p className="max-w-[56ch] text-[1.0625rem] leading-relaxed">
          {copy.note}
        </p>
      </PageHead>
      {/* With one or two tools they follow right below; a list of contents
          would only repeat them. */}
      {entries.length >= 3 ? (
        <div className={`${SITE_CONTAINER} pb-14 lg:pb-20`}>
          <ContentsTable entries={entries} locale={locale} />
        </div>
      ) : null}
      <ToolWall artifacts={software} locale={locale} />
      <section
        id="lizenzmodell"
        aria-labelledby="website-code"
        className={`${SITE_CONTAINER} scroll-mt-20 py-16 lg:py-24`}
      >
        <div className="grid gap-x-16 gap-y-4 border-t border-foreground pt-8 lg:grid-cols-2 lg:pt-10">
          <h2 id="website-code" className={`${SITE_H3} max-w-[24ch]`}>
            {website.title}
          </h2>
          <p className="max-w-[56ch] text-lg leading-relaxed">
            {website.before}
            <a
              href={PLATFORM_REPOSITORY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={link}
            >
              {website.repository}
              <span className="sr-only">{copy.externalTab}</span>
            </a>
            {website.between}
            <Link href={localizeHref("/kurse", locale)} className={link}>
              {website.courses}
            </Link>
            {website.middle}
            <Link
              href={localizeHref("/open-source/lizenzrichtlinie", locale)}
              className={link}
            >
              {website.licensePolicy}
            </Link>
            {website.after}
          </p>
        </div>
      </section>
    </>
  );
}
