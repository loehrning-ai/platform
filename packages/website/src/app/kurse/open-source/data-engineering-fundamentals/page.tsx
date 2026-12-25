import type { Metadata } from "next";
import {
  TechnicalCourseChapters,
  TechnicalCourseFigure,
  TechnicalCourseHead,
  TechnicalCourseLanding,
  TechnicalCourseSource,
} from "@/features/courses/components/technical-course-landing";
import { DataEngineeringFundamentalsLocaleProvider } from "@/features/courses/data-engineering-fundamentals/components/locale-context";
import { LayerCake } from "@/features/courses/data-engineering-fundamentals/components/simulators/layer-cake";
import {
  DATA_ENGINEERING_FUNDAMENTALS_CONFIG,
  DATA_ENGINEERING_FUNDAMENTALS_CONFIG_DE,
} from "@/features/courses/data-engineering-fundamentals/lib/config";
import { getDataEngineeringFundamentalsCourseCopy } from "@/features/courses/data-engineering-fundamentals/lib/course-copy";
import {
  DEF_CHAPTERS,
  type DefChapterId,
} from "@/features/courses/data-engineering-fundamentals/lib/types";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { JsonLd, SITE_URL, type JsonLdGraph } from "@/lib/seo/json-ld";
import {
  buildTechnicalCourseJsonLd,
  buildTechnicalCourseMetadata,
  technicalCourseHref,
} from "@/features/courses/technical/routes";

const CANONICAL_PATH = "/kurse/open-source/data-engineering-fundamentals";

const GERMAN_CHAPTER_TITLES: Readonly<Record<DefChapterId, string>> = {
  home: "Überblick",
  fund: "Grundlagen",
  ingest: "Datenaufnahme",
  stream: "Streaming",
  store: "Speicherung",
  comp: "Verarbeitung",
  orch: "Orchestrierung",
  qual: "Qualität",
  disc: "Ermittlung",
  serve: "Bereitstellung",
  gov: "Governance",
  cap: "Abschlussprojekt",
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = getDataEngineeringFundamentalsCourseCopy(locale).landingMetadata;
  return buildTechnicalCourseMetadata({
    courseSlug: "data-engineering-fundamentals",
    locale,
    target: { kind: "landing" },
    title: copy.title,
    description: copy.description,
    availableContentLocales: contentLocalesForPath(CANONICAL_PATH),
  });
}

export default async function DataEngineeringFundamentalsLandingPage() {
  const locale = await getRequestLocale();
  // Titles come from data, never from the chapter registry: importing it would
  // put every chapter's simulators into this page's client code.
  const chapters = DEF_CHAPTERS.map((meta) => ({
    id: meta.id,
    title: locale === "en" ? meta.title : GERMAN_CHAPTER_TITLES[meta.id],
    minutes: meta.estimatedMinutes,
    href: technicalCourseHref("data-engineering-fundamentals", locale, {
      kind: "chapter",
      chapterId: meta.id,
    }),
  }));
  const courseConfig =
    locale === "en"
      ? DATA_ENGINEERING_FUNDAMENTALS_CONFIG
      : DATA_ENGINEERING_FUNDAMENTALS_CONFIG_DE;
  const copy = getDataEngineeringFundamentalsCourseCopy(locale).landing;
  const overviewHref = technicalCourseHref(
    "data-engineering-fundamentals",
    locale,
    { kind: "chapter", chapterId: "home" },
  );
  const course = buildTechnicalCourseJsonLd({
    courseSlug: "data-engineering-fundamentals",
    locale,
    name: courseConfig.title,
    description: copy.jsonLdDescription,
    teaches: chapters
      .filter((chapter) => chapter.id !== "home")
      .map((chapter) => chapter.title),
    timeRequired: "PT1H30M",
  });
  const { "@context": _context, ...courseNode } = course;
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
            item: `${SITE_URL}${technicalCourseHref(
              "data-engineering-fundamentals",
              locale,
              { kind: "landing" },
            )}`,
          },
        ],
      },
      {
        ...courseNode,
        hasCourseInstance: {
          "@type": "CourseInstance",
          courseMode: "online",
          url: `${SITE_URL}${overviewHref}`,
        },
      },
    ],
  };

  return (
    <>
      <JsonLd
        data={courseJsonLd}
        id="data-engineering-fundamentals-course-jsonld"
      />
      <TechnicalCourseLanding
        courseSlug="data-engineering-fundamentals"
        locale={locale}
      >
        <TechnicalCourseHead
          courseSlug="data-engineering-fundamentals"
          locale={locale}
          band="pink"
          title={copy.title}
          lead={copy.lead}
          facts={copy.facts}
          startHref={overviewHref}
          units={chapters}
          finish={{
            href: technicalCourseHref("data-engineering-fundamentals", locale, {
              kind: "certificate",
            }),
            label: copy.finish,
          }}
          progressLabel={copy.progressLabel}
          unitLabel={copy.unitLabel}
        />

        <TechnicalCourseFigure
          title={copy.figure.title}
          text={copy.figure.text}
          source={{
            href: technicalCourseHref("data-engineering-fundamentals", locale, {
              kind: "chapter",
              chapterId: "fund",
            }),
            label: copy.figure.source,
          }}
        >
          <DataEngineeringFundamentalsLocaleProvider locale={locale}>
            <LayerCake />
          </DataEngineeringFundamentalsLocaleProvider>
        </TechnicalCourseFigure>

        <TechnicalCourseChapters
          courseSlug="data-engineering-fundamentals"
          locale={locale}
          id="chapters"
          title={copy.chaptersTitle}
          intro={copy.chaptersIntro}
          rows={chapters.map((chapter) => ({
            ...chapter,
            text: copy.chapters[chapter.id],
            unitIds: [chapter.id],
          }))}
        />

        <TechnicalCourseSource
          courseSlug="data-engineering-fundamentals"
          locale={locale}
        />
      </TechnicalCourseLanding>
    </>
  );
}
