import type { Metadata } from "next";
import { CourseOutcomes } from "@/features/courses/components/course-landing-sections";
import {
  TechnicalCourseChapters,
  TechnicalCourseFigure,
  TechnicalCourseHead,
  TechnicalCourseLanding,
  TechnicalCourseSource,
} from "@/features/courses/components/technical-course-landing";
import { DataScienceLocaleProvider } from "@/features/courses/data-science/components/locale-context";
import { ConfoundingSimulator } from "@/features/courses/data-science/components/simulators/confounding-simulator";
import { getDataScienceCourseCopy } from "@/features/courses/data-science/lib/course-copy";
import {
  DATA_SCIENCE_CONFIG,
  DATA_SCIENCE_CONFIG_DE,
} from "@/features/courses/data-science/lib/config";
import { getDsTranslatedCoreChapterMeta } from "@/features/courses/data-science/lib/localized-core-meta";
import { dsChapterHref } from "@/features/courses/data-science/lib/routes";
import { DS_NUMBERED_CHAPTER_IDS } from "@/features/courses/data-science/lib/types";
import { SITE_CONTAINER } from "@/components/site/classes";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { JsonLd, SITE_URL, type JsonLdGraph } from "@/lib/seo/json-ld";
import {
  buildTechnicalCourseJsonLd,
  buildTechnicalCourseMetadata,
  technicalCourseHref,
} from "@/features/courses/technical/routes";

const CANONICAL_PATH = "/kurse/open-source/data-science";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = getDataScienceCourseCopy(locale).landingMetadata;
  return buildTechnicalCourseMetadata({
    courseSlug: "data-science",
    locale,
    target: { kind: "landing" },
    title: copy.title,
    description: copy.description,
    availableContentLocales: contentLocalesForPath(CANONICAL_PATH),
  });
}

export default async function DataScienceOverviewPage() {
  const locale = await getRequestLocale();
  // Metas come from data, never from the chapter registry: importing it would
  // put every chapter's simulators into this page's client code.
  const chapters = DS_NUMBERED_CHAPTER_IDS.map((id) => ({
    id,
    meta: getDsTranslatedCoreChapterMeta(id, locale),
    href: dsChapterHref(id, locale),
  }));
  const copy = getDataScienceCourseCopy(locale);
  const course = buildTechnicalCourseJsonLd({
    courseSlug: "data-science",
    locale,
    name: (locale === "en" ? DATA_SCIENCE_CONFIG : DATA_SCIENCE_CONFIG_DE)
      .title,
    description: copy.jsonLdDescription,
    teaches: chapters.map((chapter) => chapter.meta.title),
    timeRequired: "PT2H",
  });
  const { "@context": _context, ...courseNode } = course;
  const localizedCourseHref = technicalCourseHref("data-science", locale, {
    kind: "landing",
  });
  const courseJsonLd: JsonLdGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: copy.breadcrumbs[0],
            item: locale === "en" ? `${SITE_URL}/en` : SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: copy.breadcrumbs[1],
            item:
              locale === "en" ? `${SITE_URL}/en/kurse` : `${SITE_URL}/kurse`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: copy.breadcrumbs[2],
            item: `${SITE_URL}${localizedCourseHref}`,
          },
        ],
      },
      {
        ...courseNode,
        hasCourseInstance: {
          "@type": "CourseInstance",
          courseMode: "online",
          url: `${SITE_URL}${localizedCourseHref}`,
        },
      },
    ],
  };
  const landing = copy.landing;

  return (
    <>
      <JsonLd data={courseJsonLd} id="data-science-course-jsonld" />
      <TechnicalCourseLanding courseSlug="data-science" locale={locale}>
        <TechnicalCourseHead
          courseSlug="data-science"
          locale={locale}
          band="sky"
          title={landing.title}
          lead={landing.lead}
          facts={landing.facts}
          startHref={dsChapterHref("fund", locale)}
          units={chapters.map(({ id, meta, href }) => ({
            id,
            title: meta.title,
            href,
          }))}
          finish={{
            href: technicalCourseHref("data-science", locale, {
              kind: "certificate",
            }),
            label: landing.finish,
          }}
          progressLabel={landing.progressLabel}
          unitLabel={landing.unitLabel}
        />

        <TechnicalCourseFigure
          title={landing.figure.title}
          text={landing.figure.text}
          source={{ href: dsChapterHref("causal", locale), label: landing.figure.source }}
        >
          <DataScienceLocaleProvider locale={locale}>
            <ConfoundingSimulator />
          </DataScienceLocaleProvider>
        </TechnicalCourseFigure>

        <div className={`${SITE_CONTAINER} pt-16 lg:pt-28`}>
          <CourseOutcomes
            title={landing.outcomesTitle}
            items={landing.outcomes}
            wide
          />
        </div>

        <TechnicalCourseChapters
          courseSlug="data-science"
          locale={locale}
          id="chapters"
          title={landing.chaptersTitle}
          intro={landing.chaptersIntro}
          rows={chapters.map(({ id, meta, href }) => ({
            id,
            title: meta.title,
            text: landing.chapters[id],
            minutes: meta.estimatedMinutes,
            href,
            unitIds: [id],
          }))}
        />

        <TechnicalCourseSource courseSlug="data-science" locale={locale} />
      </TechnicalCourseLanding>
    </>
  );
}
