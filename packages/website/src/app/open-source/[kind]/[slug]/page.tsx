import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H1,
  SITE_H2,
  SITE_LEAD,
  SITE_LINK,
} from "@/components/site/classes";
import { CommandBlock } from "@/features/open-source/components/command-block";
import {
  CvExampleNote,
  CvExamplePage,
  CvYamlSheet,
} from "@/features/open-source/components/cv-example";
import { OutputFilm } from "@/features/open-source/components/output-film";
import { LiveExample } from "@/features/open-source/components/live-example";
import { SoftwareArtifactGuide } from "@/features/open-source/components/software-artifact-guide";
import {
  DrawnBuild,
  ToolFacts,
  ToolPicture,
} from "@/features/open-source/components/tool-plate";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import {
  buildLocaleAlternates,
  localizeHref,
  type Locale,
} from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import {
  OPEN_SOURCE_PROJECT_ARTIFACTS,
  OPEN_SOURCE_TOOL_ARTIFACTS,
  OPEN_SOURCE_VIDEO_ARTIFACTS,
  getOpenSourceArtifactByRoute,
  plateNumber,
  type ProjectArtifact,
  type ToolArtifact,
} from "@/features/open-source/lib/artifacts";
import {
  CV_EXAMPLE_COPY,
  localizeOpenSourceArtifact,
  OPEN_SOURCE_DETAIL_COPY,
  SOFTWARE_GUIDE_COPY,
  SPECIMEN_COPY,
} from "@/features/open-source/lib/display-copy";
import { shelveFilms } from "@/features/open-source/lib/film-shelf";
import { toolBand } from "@/features/open-source/lib/tool-band";
import { absoluteUrl } from "@/lib/seo/entity";
import {
  JsonLd,
  ORG_ID,
  PERSON_ID,
  SITE_URL,
  WEBSITE_ID,
} from "@/lib/seo/json-ld";
import type { JsonLdGraph } from "@/lib/seo/json-ld";

type PageProps = {
  params: Promise<{ kind: string; slug: string }>;
};

const DETAIL_ARTIFACTS = [
  ...OPEN_SOURCE_TOOL_ARTIFACTS,
  ...OPEN_SOURCE_PROJECT_ARTIFACTS,
  ...OPEN_SOURCE_VIDEO_ARTIFACTS,
] as const;

export const dynamicParams = false;

export function generateStaticParams() {
  return DETAIL_ARTIFACTS.map((artifact) => ({
    kind: `${artifact.kind}s`,
    slug: artifact.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { kind, slug } = await params;
  const registryArtifact = getOpenSourceArtifactByRoute(kind, slug);
  if (!registryArtifact) return {};
  const locale = await getRequestLocale();
  const artifact = localizeOpenSourceArtifact(registryArtifact, locale);
  const localizedPath = localizeHref(artifact.href, locale);

  return {
    title: artifact.title,
    description: artifact.description,
    alternates: {
      ...buildLocaleAlternates(
        artifact.href,
        contentLocalesForPath(artifact.href),
      ),
      canonical: localizedPath,
    },
    robots: { index: true, follow: true },
    openGraph: {
      title: artifact.title,
      description: artifact.description,
      url: absoluteUrl(localizedPath),
      siteName: "loehrning.ai",
      locale: locale === "de" ? "de_DE" : "en_GB",
      type: artifact.kind === "video" ? "video.other" : "website",
    },
    twitter: {
      card: "summary_large_image",
      title: artifact.title,
      description: artifact.description,
    },
  };
}

export default async function OpenSourceArtifactDetailPage({
  params,
}: PageProps) {
  const { kind, slug } = await params;
  const registryArtifact = getOpenSourceArtifactByRoute(kind, slug);
  if (!registryArtifact) notFound();
  const locale = await getRequestLocale();
  const copy = OPEN_SOURCE_DETAIL_COPY[locale];
  const artifact = localizeOpenSourceArtifact(registryArtifact, locale);

  const launchHref =
    artifact.kind === "video" ? artifact.watchHref : artifact.launchHref;
  const artifactUrl = absoluteUrl(localizeHref(artifact.href, locale));
  const collectionUrl = absoluteUrl(localizeHref("/open-source", locale));
  const homeUrl = locale === "de" ? SITE_URL : absoluteUrl("/en");
  const jsonLd: JsonLdGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: copy.breadcrumbHome,
            item: homeUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: copy.breadcrumbApps,
            item: collectionUrl,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: artifact.title,
            item: artifactUrl,
          },
        ],
      },
      {
        "@type":
          artifact.kind === "tool"
            ? "SoftwareApplication"
            : artifact.kind === "project"
              ? "SoftwareSourceCode"
              : "VideoObject",
        "@id": `${artifactUrl}#artifact`,
        name: artifact.title,
        description: artifact.description,
        url: artifactUrl,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntityOfPage: artifactUrl,
        publisher: { "@id": ORG_ID },
        creator: { "@id": PERSON_ID },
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
              transcript: absoluteUrl(artifact.transcriptHref),
            }
          : {}),
      },
    ],
  };

  const software = artifact.kind === "video" ? null : artifact;
  const number = software ? plateNumber(software.id) : null;
  const drawn = software?.guide.specimen?.kind === "drawn";

  return (
    <>
      <JsonLd
        data={jsonLd}
        id={`open-source-${artifact.kind}-${artifact.slug}-jsonld`}
      />
      <article aria-labelledby="artifact-title">
        <div data-band={toolBand(artifact.id)}>
          <div
            className={`${SITE_CONTAINER} grid gap-x-16 gap-y-10 pb-12 pt-4 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:pb-20 lg:pt-8`}
          >
            <header className={software ? "" : "lg:col-span-2"}>
              <Link
                href={localizeHref("/open-source", locale)}
                className={SITE_LINK}
              >
                {copy.back}
              </Link>
              <h1 id="artifact-title" className={`${SITE_H1} mt-5`}>
                {artifact.title}
              </h1>
              <p className={`${SITE_LEAD} mt-5 max-w-[46ch]`}>
                {artifact.description}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                {launchHref ? (
                  launchHref.startsWith("https://") ? (
                    <a
                      href={launchHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={SITE_BUTTON}
                    >
                      {copy.open}
                      <span className="sr-only">{copy.externalTab}</span>
                    </a>
                  ) : (
                    <Link
                      href={localizeHref(launchHref, locale)}
                      className={SITE_BUTTON}
                    >
                      {copy.openInternal}
                    </Link>
                  )
                ) : null}
                <a
                  href={artifact.source.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={SITE_BUTTON_QUIET}
                >
                  {copy.source}
                  <span className="sr-only">{copy.externalTab}</span>
                </a>
              </div>
            </header>

            {artifact.kind === "video" ? (
              <section
                className="lg:col-span-2"
                aria-label={`${copy.videoLabel}: ${artifact.title}`}
              >
                <video
                  className="aspect-video w-full"
                  controls
                  preload="metadata"
                  poster={artifact.posterSrc}
                >
                  <source
                    src={artifact.watchHref}
                    type={artifact.mediaFiles.video.mimeType}
                  />
                  <track
                    kind="captions"
                    src={artifact.captionsHref}
                    srcLang={artifact.publication.captionLanguage}
                    label={artifact.publication.captionLanguage}
                    default
                  />
                </video>
                <Link
                  href={artifact.transcriptHref}
                  className={`${SITE_LINK} mt-3`}
                >
                  {copy.transcript}
                </Link>
              </section>
            ) : null}

            {drawn ? (
              <CvPair locale={locale} />
            ) : software && number ? (
              <>
                <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-4">
                  <ToolPicture
                    artifact={software}
                    number={number}
                    locale={locale}
                  />
                </div>
                {software.guide.quickstart ? (
                  <section
                    aria-labelledby="quickstart"
                    className="min-w-0 lg:col-start-1"
                  >
                    <QuickstartText artifact={software} locale={locale} />
                    <div className="mt-6">
                      <QuickstartCommand artifact={software} locale={locale} />
                    </div>
                  </section>
                ) : null}
              </>
            ) : null}
          </div>
        </div>

        {software && number ? (
          <SoftwareDetail artifact={software} number={number} locale={locale} />
        ) : null}
      </article>
    </>
  );
}

/** The file on the left under the title, the page it becomes on the right. */
function CvPair({ locale }: { readonly locale: Locale }) {
  const copy = CV_EXAMPLE_COPY[locale];
  const caption = "mb-4 text-lg font-bold leading-snug";
  return (
    <>
      <div className="min-w-0 lg:col-start-1 lg:row-start-2 lg:flex lg:flex-col">
        <h2 className={caption}>{copy.input}</h2>
        <div className="relative h-80 lg:h-auto lg:flex-1">
          <CvYamlSheet locale={locale} className="absolute inset-0" />
        </div>
      </div>
      <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-4">
        <h2 className={caption}>{copy.output}</h2>
        <CvExamplePage locale={locale} />
      </div>
      <CvExampleNote locale={locale} className="lg:col-start-2" />
    </>
  );
}

type SoftwareProps = {
  readonly artifact: ToolArtifact | ProjectArtifact;
  readonly locale: Locale;
};

/** What the one command does and what has to be there before. */
function QuickstartText({ artifact, locale }: SoftwareProps) {
  const copy = OPEN_SOURCE_DETAIL_COPY[locale];
  return (
    <>
      <h2 id="quickstart" className={SITE_H2}>
        {copy.oneCommand}
      </h2>
      <p className="mt-4 max-w-[56ch] text-lg leading-relaxed">
        {copy.oneCommandLead} {artifact.guide.quickstart?.note}
      </p>
    </>
  );
}

function QuickstartCommand({ artifact, locale }: SoftwareProps) {
  const { quickstart } = artifact.guide;
  return quickstart ? (
    <CommandBlock
      command={quickstart.command}
      label={SOFTWARE_GUIDE_COPY[locale].copyCommand(artifact.title)}
      locale={locale}
      quickstart
    />
  ) : null;
}

function SoftwareDetail({
  artifact,
  number,
  locale,
}: SoftwareProps & { readonly number: string }) {
  const copy = OPEN_SOURCE_DETAIL_COPY[locale];
  const { guide } = artifact;
  const drawn = guide.specimen?.kind === "drawn";
  const films = shelveFilms(guide.outputFilms ?? []);
  // Only what the head does not show already: with a film there, the promo
  // screenshot adds nothing; without one it is the head picture itself. The
  // finished A4 page stands in the head of CV Engine.
  const stills = [
    ...(drawn
      ? [{ ...guide.screenshot, caption: guide.screenshot.alt, alt: "" }]
      : []),
    ...(guide.demo ?? []).filter(
      (still) => !drawn || still.width > still.height,
    ),
  ];
  const caption =
    "mt-4 max-w-[56ch] text-base leading-relaxed text-muted-foreground";
  const block = `${SITE_CONTAINER} pt-14 lg:pt-24`;

  return (
    <>
      {drawn && guide.quickstart ? (
        <section
          aria-labelledby="quickstart"
          className={`${block} grid gap-x-16 gap-y-6 lg:grid-cols-2`}
        >
          <div>
            <QuickstartText artifact={artifact} locale={locale} />
          </div>
          <div className="min-w-0">
            <QuickstartCommand artifact={artifact} locale={locale} />
          </div>
        </section>
      ) : null}

      {drawn ? (
        <section aria-labelledby="second-page" className={block}>
          <DrawnBuild artifact={artifact} number={number} locale={locale} />
        </section>
      ) : null}

      {films.length + stills.length > 0 ? (
        <section aria-labelledby="real-output" className={block}>
          <h2 id="real-output" className={SITE_H2}>
            {copy.pictures}
          </h2>
          {/* One picture per row on a phone, so editor screens stay readable.
              Stills are stored web-ready (each under 250 KB, see
              ASSET_MANIFEST.json), so they skip the image optimizer. */}
          <ul className="mt-8 grid gap-x-16 gap-y-12 md:grid-cols-2 lg:mt-10">
            {films.map(({ film, className }) => (
              <li key={film.src} className={`min-w-0 ${className}`.trim()}>
                <figure>
                  <OutputFilm
                    film={film}
                    title={artifact.title}
                    labels={{
                      play: SPECIMEN_COPY[locale].play,
                      pause: SPECIMEN_COPY[locale].pause,
                    }}
                  />
                  <figcaption className={caption}>{film.alt}</figcaption>
                </figure>
              </li>
            ))}
            {stills.map((still) => (
              <li key={still.src} className="min-w-0">
                <figure>
                  <Image
                    src={still.src}
                    alt={still.alt}
                    width={still.width}
                    height={still.height}
                    unoptimized
                    className="h-auto w-full"
                  />
                  <figcaption className={caption}>{still.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {guide.liveExample ? (
        <div className={block}>
          <LiveExample example={guide.liveExample} locale={locale} />
        </div>
      ) : null}

      <div className={`${block} pb-16 lg:pb-24`}>
        <SoftwareArtifactGuide artifact={artifact} locale={locale} />
        <ToolFacts
          artifact={artifact}
          locale={locale}
          className="mt-8 lg:mt-10"
        />
      </div>
    </>
  );
}
