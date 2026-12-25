import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { TEXT_LINK } from "@/components/site/text-layout";
import { PosterArt } from "@/components/plakat";
import {
  SITE_BUTTON,
  SITE_CONTAINER,
  SITE_H2,
  SITE_H3,
  SITE_LINK,
} from "@/components/site/classes";
import { PageHead } from "@/components/site/page-head";
import { COURSE_CATALOG } from "@/features/courses/catalog/catalog";
import { numberWord } from "@/features/courses/catalog/course-hub-copy";
import {
  COURSE_PICTURE_HEIGHT,
  COURSE_PICTURE_WIDTH,
  coursePeoplePicture,
} from "@/features/courses/components/course-people-picture";
import { TOTAL_QUESTIONS } from "@/features/ki-check/lib/questions";
import { LAB_TASKS } from "@/features/lab/lib/tasks";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import {
  buildLocaleAlternates,
  localizeHref,
  type Locale,
} from "@/lib/i18n/locale";
import { ENTRY_COPY } from "@/lib/i18n/public-info-copy";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { workshopPlakat } from "@/lib/plakat/palettes";
import { JsonLd, ORG_ID, SITE_URL } from "@/lib/seo/json-ld";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";
import { WORKSHOPS } from "@/features/workshops/catalog/workshops";
import { ENTRY_PAGE_COPY } from "./einstieg-copy";

const PATH = "/einstieg";
const EXPLANATION_ID = "was-ist-ki";
const AI_ACT_SOURCE = "https://eur-lex.europa.eu/eli/reg/2024/1689/oj";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = ENTRY_COPY[locale].metadata;
  const localizedPath = localizeHref(PATH, locale);
  const metadata = createPublicPageMetadata({
    title: copy.title,
    description: copy.description,
    path: localizedPath,
    locale,
    hasRouteCard: true,
  });

  return {
    ...metadata,
    alternates: {
      ...buildLocaleAlternates(PATH, contentLocalesForPath(PATH)),
      canonical: localizedPath,
    },
    openGraph: metadata.openGraph
      ? {
          ...metadata.openGraph,
          type: "article",
          locale: locale === "de" ? "de_DE" : "en_GB",
        }
      : metadata.openGraph,
  };
}

function EinstiegContent({ locale }: { readonly locale: Locale }) {
  const { metadata } = ENTRY_COPY[locale];
  const localizedPath = localizeHref(PATH, locale);
  const article = {
    "@context": "https://schema.org" as const,
    "@type": "Article",
    headline: metadata.title,
    description: metadata.description,
    url: `${SITE_URL}${localizedPath}`,
    inLanguage: locale === "de" ? "de-DE" : "en-GB",
    isAccessibleForFree: true,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
  };

  const { title, lead, leadLink, starts, ai, author, authorLink } =
    ENTRY_PAGE_COPY[locale];
  const word = (count: number) => numberWord(locale, count);
  const learnPicture = coursePeoplePicture("ki-fuehrerschein");
  const teamPoster = workshopPlakat("esg-berichte-mit-ki");
  const picture = {
    alt: "",
    sizes: "(min-width: 1024px) 18rem, (min-width: 640px) 15rem, 100vw",
  } as const;

  return (
    <>
      <JsonLd data={article} id="einstieg-article-jsonld" />

      <article>
        <PageHead
          title={title}
          lead={
            <>
              {lead}{" "}
              <a href={`#${EXPLANATION_ID}`} className={TEXT_LINK}>
                {leadLink}
              </a>
              .
            </>
          }
        />

        <ol className={SITE_CONTAINER} data-orientation-actions>
          <Start
            title={starts.tests.title}
            text={starts.tests.text(word(LAB_TASKS.length))}
            picture={
              <Image
                {...picture}
                src="/lab/papers/fahrplan.webp"
                width={1960}
                height={1914}
                priority
                className="h-full w-full object-cover object-top"
              />
            }
          >
            <Link
              href={localizeHref("/tests", locale)}
              prefetch={false}
              className={SITE_BUTTON}
            >
              {starts.tests.action}
            </Link>
          </Start>

          <Start
            title={starts.learn.title}
            text={starts.learn.text(word(TOTAL_QUESTIONS))}
            picture={
              learnPicture ? (
                <Image
                  {...picture}
                  src={learnPicture.src}
                  width={COURSE_PICTURE_WIDTH}
                  height={COURSE_PICTURE_HEIGHT}
                  sizes="(min-width: 640px) 26rem, 150vw"
                  className={`h-full w-full object-cover ${learnPicture.focus}`}
                />
              ) : null
            }
          >
            <StartLink href="/ki-check" locale={locale}>
              {starts.learn.action}
            </StartLink>
            <StartLink href="/ki-fuehrerschein" locale={locale}>
              {starts.learn.course}
            </StartLink>
            <StartLink href="/kurse" locale={locale}>
              {starts.learn.courses(word(COURSE_CATALOG.length))}
            </StartLink>
          </Start>

          <Start
            title={starts.team.title}
            text={starts.team.text(word(WORKSHOPS.length))}
            picture={
              teamPoster ? (
                <span aria-hidden="true" className="block h-full">
                  <PosterArt
                    plakat={teamPoster.plakat}
                    motif={teamPoster.motif}
                    preserveAspectRatio="xMidYMax slice"
                  />
                </span>
              ) : null
            }
          >
            <StartLink href="/workshops" locale={locale}>
              {starts.team.action}
            </StartLink>
          </Start>

          <Start
            title={starts.apps.title}
            text={starts.apps.text("")}
            picture={
              <Image
                {...picture}
                src="/artifacts/tools/cv-engine/demo/yaml-view.webp"
                width={1440}
                height={900}
                className="h-full w-full border border-hairline object-cover"
              />
            }
          >
            <StartLink href="/open-source" locale={locale}>
              {starts.apps.action}
            </StartLink>
          </Start>

          <Start
            title={starts.read.title}
            text={starts.read.text("")}
            picture={
              <Image
                {...picture}
                src="/book-covers/ki-landschaft-2026-1.png"
                width={778}
                height={1100}
                className="h-full w-full object-cover object-[50%_72%]"
              />
            }
          >
            <StartLink href="/buecher" locale={locale}>
              {starts.read.action}
            </StartLink>
            <StartLink href="/blog" locale={locale}>
              {starts.read.blog}
            </StartLink>
          </Start>
        </ol>

        <section
          id={EXPLANATION_ID}
          aria-labelledby="definition-heading"
          data-band="apricot"
          className="mt-10 lg:mt-16"
        >
          <div
            className={`${SITE_CONTAINER} grid gap-x-16 gap-y-10 py-12 lg:grid-cols-2 lg:py-20`}
          >
            <div className="max-w-[56ch] text-lg leading-relaxed">
              <h2 id="definition-heading" className={SITE_H2}>
                {ai.title}
              </h2>
              <p className="mt-5">{ai.definition}</p>
              <p className="mt-3">
                {ai.source}{" "}
                <a href={AI_ACT_SOURCE} className={TEXT_LINK}>
                  EUR-Lex
                </a>
              </p>
              <h3 className={`${SITE_H3} mt-9`}>{ai.limitTitle}</h3>
              <p className="mt-2">{ai.limit}</p>
            </div>

            <ul data-testid="beispiel-cards" className="lg:pt-2">
              {ai.examples.map((example) => (
                <li
                  key={example.id}
                  data-testid={`beispiel-${example.id}`}
                  className="border-t border-[var(--day-ink)] py-5"
                >
                  <h3 className={SITE_H3}>{example.title}</h3>
                  <p className="mt-2 max-w-[56ch] text-lg leading-relaxed">
                    {example.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <p
          className={`${SITE_CONTAINER} flex flex-wrap items-center gap-x-3 py-10 text-lg lg:py-14`}
        >
          {author}
          <StartLink href="/ueber-mich" locale={locale}>
            {authorLink}
          </StartLink>
        </p>
      </article>
    </>
  );
}

/** One way in: a picture of it, what the visitor can do, where it is. */
function Start({
  title,
  text,
  picture,
  children,
}: {
  readonly title: string;
  readonly text: string;
  readonly picture: ReactNode;
  readonly children: ReactNode;
}) {
  return (
    <li className="grid gap-x-10 gap-y-5 border-t border-foreground py-6 sm:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-x-16 lg:py-8">
      <div className="aspect-[2/1] overflow-hidden sm:aspect-[16/10] sm:self-start">
        {picture}
      </div>
      <div className="grid gap-x-12 gap-y-3 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]">
        <h2 className={`${SITE_H3} max-w-[20ch] text-balance lg:text-3xl`}>
          {title}
        </h2>
        <div>
          <p className="max-w-[56ch] text-lg leading-relaxed">{text}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-7 gap-y-1">
            {children}
          </div>
        </div>
      </div>
    </li>
  );
}

function StartLink({
  href,
  locale,
  children,
}: {
  readonly href: string;
  readonly locale: Locale;
  readonly children: ReactNode;
}) {
  return (
    <Link
      href={localizeHref(href, locale)}
      prefetch={false}
      className={`${SITE_LINK} text-[1.0625rem]`}
    >
      {children}
    </Link>
  );
}

export default async function EinstiegPage() {
  const locale = await getRequestLocale();
  return <EinstiegContent locale={locale} />;
}
