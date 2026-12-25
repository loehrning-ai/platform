import type { Metadata } from "next";
import {
  TechnicalCourseChapters,
  TechnicalCourseFigure,
  TechnicalCourseHead,
  TechnicalCourseLanding,
  TechnicalCourseSource,
} from "@/features/courses/components/technical-course-landing";
import { DataInfraWidgetLocaleProvider } from "@/features/courses/data-infrastructure/components/widget-locale-context";
import { KafkaTopic } from "@/features/courses/data-infrastructure/components/widgets/kafka-topic";
import { getDataInfraCourseCopy } from "@/features/courses/data-infrastructure/lib/course-copy";
import { getDataInfraLandingManifest } from "@/features/courses/data-infrastructure/lib/landing-manifest";
import {
  checkpointLessonId,
  type DataInfraLessonId,
} from "@/features/courses/data-infrastructure/lib/types";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { JsonLd, SITE_URL, type JsonLdGraph } from "@/lib/seo/json-ld";
import {
  buildTechnicalCourseJsonLd,
  buildTechnicalCourseMetadata,
  technicalCourseHref,
} from "@/features/courses/technical/routes";

const CANONICAL_PATH = "/kurse/open-source/data-infrastructure";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const copy = getDataInfraCourseCopy(locale).landingMetadata;
  return buildTechnicalCourseMetadata({
    courseSlug: "data-infrastructure",
    locale,
    target: { kind: "landing" },
    title: copy.title,
    description: copy.description,
    availableContentLocales: contentLocalesForPath(CANONICAL_PATH),
  });
}

export default async function DataInfrastructureLandingPage() {
  const locale = await getRequestLocale();
  const { courseTitle, lessons, tracks } = getDataInfraLandingManifest(locale);
  const copy = getDataInfraCourseCopy(locale).landing;
  const lessonHref = (lessonId: DataInfraLessonId) =>
    technicalCourseHref("data-infrastructure", locale, {
      kind: "lesson",
      lessonId,
    });
  const readerHref = technicalCourseHref("data-infrastructure", locale, {
    kind: "reader",
  });
  const course = buildTechnicalCourseJsonLd({
    courseSlug: "data-infrastructure",
    locale,
    name: courseTitle,
    description: copy.jsonLdDescription,
    teaches: tracks.map((track) => track.title),
    timeRequired: "PT3H",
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
            item: `${SITE_URL}${technicalCourseHref("data-infrastructure", locale, { kind: "landing" })}`,
          },
        ],
      },
      {
        ...courseNode,
        hasCourseInstance: {
          "@type": "CourseInstance",
          courseMode: "online",
          url: `${SITE_URL}${readerHref}`,
        },
      },
    ],
  };

  return (
    <>
      <JsonLd data={courseJsonLd} id="data-infrastructure-course-jsonld" />
      <TechnicalCourseLanding courseSlug="data-infrastructure" locale={locale}>
        <TechnicalCourseHead
          courseSlug="data-infrastructure"
          locale={locale}
          band="apricot"
          title={copy.title}
          lead={copy.lead}
          facts={copy.facts}
          startHref={lessonHref("mental-model")}
          units={lessons.map(({ id, title }) => ({
            id,
            title,
            href: lessonHref(id),
          }))}
          finish={{
            href: technicalCourseHref("data-infrastructure", locale, {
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
          source={{ href: lessonHref("streaming"), label: copy.figure.source }}
        >
          <DataInfraWidgetLocaleProvider locale={locale}>
            <div data-kafka>
              <KafkaTopic
                lessonId={checkpointLessonId("streaming")}
                cpId="kafka"
              />
            </div>
          </DataInfraWidgetLocaleProvider>
        </TechnicalCourseFigure>

        <TechnicalCourseChapters
          courseSlug="data-infrastructure"
          locale={locale}
          id="tracks"
          title={copy.lessonsTitle}
          intro={copy.lessonsIntro}
          groups={tracks.map((track) => ({
            id: track.id,
            title: track.title.replace(/\.$/, ""),
            text: track.hint,
            rows: lessons
              .filter((lesson) => lesson.trackId === track.id)
              .map((lesson) => ({
                id: lesson.id,
                title: lesson.title,
                text: lesson.hook,
                minutes: lesson.durationMinutes,
                href: lessonHref(lesson.id),
                unitIds: [lesson.id],
              })),
          }))}
        />

        <TechnicalCourseSource
          courseSlug="data-infrastructure"
          locale={locale}
        />
      </TechnicalCourseLanding>
    </>
  );
}
