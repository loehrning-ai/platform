import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { JsonLd, SITE_URL } from "@/lib/seo/json-ld";
import { createCoursesGraph } from "@/features/courses/discovery/course-discovery";
import { COURSE_HUB_COPY } from "@/features/courses/catalog/course-hub-copy";
import { TOTAL_QUESTIONS } from "@/features/ki-check/lib/questions";
import {
  buildLocaleAlternates,
  localizeHref,
  type Locale,
} from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { LearningAtlas, type OpenStart } from "@/features/courses/components/hub/learning-atlas";
import { getCourseAccess } from "@/features/courses/catalog/access";
import { getWorkshops } from "@/features/workshops/catalog/workshops";
import {
  SITE_CONTAINER,
  SITE_H1,
  SITE_H3,
  SITE_LEAD,
  SITE_LINK,
} from "@/components/site/classes";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = COURSE_HUB_COPY[locale];
  const pathname = localizeHref("/kurse", locale);
  const socialImage = {
    url: `${SITE_URL}/kurse/opengraph-image`,
    width: 1200,
    height: 630,
    alt: copy.metadataImageAlt,
  };

  return {
    title: copy.metadataTitle,
    description: copy.metadataDescription,
    robots: { index: true, follow: true },
    alternates: {
      ...buildLocaleAlternates("/kurse", ["de", "en"]),
      canonical: pathname,
    },
    openGraph: {
      title: copy.metadataTitle,
      description: copy.metadataDescription,
      url: `${SITE_URL}${pathname}`,
      siteName: "loehrning.ai",
      locale: locale === "en" ? "en_GB" : "de_DE",
      alternateLocale: [locale === "en" ? "de_DE" : "en_GB"],
      type: "website",
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.metadataTitle,
      description: copy.metadataDescription,
      images: [{ url: socialImage.url, alt: socialImage.alt }],
    },
  };
}

/**
 * What a reader who uses AI at work can begin where the foundation courses
 * cannot be started. Workshop 03 covers the same two things as the first of
 * them, data for an AI and checking its answer, and needs only a browser.
 */
const OPEN_START_WORKSHOP = "datenbereitschaft-fuer-ki";

const OPEN_START_COPY = {
  de: {
    text: "Eine KI rechnet aus einer richtigen Datei eine falsche Tabelle. Du findest den Fehler und lernst, worauf du bei einer KI-Zahl achtest, bevor du sie weitergibst.",
    facts: (minutes: number) =>
      `Der Workshop dauert allein etwa ${minutes}\u00a0Minuten. Ein Browser, Papier und ein Stift reichen.`,
  },
  en: {
    text: "An AI turns a correct file into a wrong table. You find the mistake and learn what to check in an AI figure before you pass it on.",
    facts: (minutes: number) =>
      `On your own the workshop takes about ${minutes}\u00a0minutes. A browser, paper and a pen are enough.`,
  },
} as const;

function openStart(
  locale: Locale,
  workshops: ReturnType<typeof getWorkshops>,
): OpenStart | undefined {
  const workshop = workshops.find(({ slug }) => slug === OPEN_START_WORKSHOP);
  if (!workshop) return undefined;
  const copy = OPEN_START_COPY[locale];
  return {
    href: localizeHref(`/workshops/${workshop.slug}`, locale),
    title: workshop.title,
    text: copy.text,
    facts: copy.facts(workshop.minutesSelfStudy),
  };
}

/** "KI-Kurse" stays on one line: a browser may break after the hyphen. */
function keepTogether(text: string) {
  return text.split(" ").map((word, index) => (
    <Fragment key={index}>
      {index > 0 ? " " : null}
      {word.includes("-") ? (
        <span className="whitespace-nowrap">{word}</span>
      ) : (
        word
      )}
    </Fragment>
  ));
}

export default async function KursePage() {
  const locale = await getRequestLocale();
  const copy = COURSE_HUB_COPY[locale];
  const workshops = getWorkshops(locale);
  const access = getCourseAccess();
  const signInAvailable = !Object.values(access).includes("unavailable");

  return (
    <>
      <JsonLd data={createCoursesGraph(locale)} id="kurse-hub-jsonld" />
      <LearningAtlas
        locale={locale}
        access={access}
        openStart={openStart(locale, workshops)}
        intro={
          <>
            <h1 className={SITE_H1}>{keepTogether(copy.heading)}</h1>
            <p className={`${SITE_LEAD} mt-5 max-w-[48ch]`}>{copy.intro}</p>
          </>
        }
        help={
          <p className="mt-3 flex flex-wrap items-center gap-x-2 text-[1.0625rem]">
            {/* One line on a narrow phone: there the question is "Unsicher?". */}
            <span className="min-[430px]:hidden">{copy.firstStepShort}</span>
            <span className="max-[429px]:hidden">{copy.firstStep}</span>{" "}
            <Link
              href={localizeHref("/ki-check", locale)}
              className={SITE_LINK}
            >
              {copy.checkLabel(TOTAL_QUESTIONS)}
            </Link>
          </p>
        }
      />

      <div
        className={`${SITE_CONTAINER} grid gap-x-16 gap-y-12 pb-16 pt-16 lg:grid-cols-2 lg:pb-28 lg:pt-24`}
      >
        <section aria-labelledby="kurse-access-heading">
          <h2 id="kurse-access-heading" className={SITE_H3}>
            {copy.accessHeading}
          </h2>
          <p className="mt-3 max-w-[54ch] text-lg leading-relaxed text-pretty">
            {copy.accessBody}
            {signInAvailable ? null : ` ${copy.accessUnavailable}`}
          </p>
          {signInAvailable ? (
            <Link
              href={localizeHref("/konto", locale)}
              prefetch={false}
              className={`${SITE_LINK} mt-2`}
            >
              {copy.accessAction}
            </Link>
          ) : null}
        </section>
        <section
          aria-labelledby="kurse-workshops-heading"
          data-kurse-workshops
        >
          <h2 id="kurse-workshops-heading" className={SITE_H3}>
            {copy.workshopsHeading}
          </h2>
          <p className="mt-3 max-w-[54ch] text-lg leading-relaxed text-pretty">
            {copy.workshopsBody(workshops.length)}
          </p>
          <Link
            href={localizeHref("/workshops", locale)}
            className={`${SITE_LINK} mt-2`}
          >
            {copy.workshopsAction}
          </Link>
        </section>
      </div>
    </>
  );
}
