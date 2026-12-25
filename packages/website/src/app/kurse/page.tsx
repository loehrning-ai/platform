import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { JsonLd, SITE_URL } from "@/lib/seo/json-ld";
import { createCoursesGraph } from "@/lib/seo/course-discovery";
import { COURSE_HUB_COPY } from "@/features/courses/catalog/course-hub-copy";
import { buildLocaleAlternates, localizeHref } from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { LearningAtlas } from "./learning-atlas";
import { getCourseAccess } from "@/features/courses/catalog/access";
import { getWorkshops } from "@/lib/workshops";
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
  const workshopCount = getWorkshops(locale).length;

  return (
    <>
      <JsonLd data={createCoursesGraph(locale)} id="kurse-hub-jsonld" />
      <LearningAtlas
        locale={locale}
        access={getCourseAccess()}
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
              {copy.checkLabel}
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
          </p>
          <Link
            href={localizeHref("/konto", locale)}
            prefetch={false}
            className={`${SITE_LINK} mt-2`}
          >
            {copy.accessAction}
          </Link>
        </section>
        <section
          aria-labelledby="kurse-workshops-heading"
          data-kurse-workshops
        >
          <h2 id="kurse-workshops-heading" className={SITE_H3}>
            {copy.workshopsHeading}
          </h2>
          <p className="mt-3 max-w-[54ch] text-lg leading-relaxed text-pretty">
            {copy.workshopsBody(workshopCount)}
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
