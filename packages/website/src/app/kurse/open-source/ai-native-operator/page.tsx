import type { Metadata } from "next";
import { SITE_CONTAINER } from "@/components/site/classes";
import { CourseOutcomes } from "@/features/courses/components/course-landing-sections";
import { CourseAssessmentCta } from "@/features/courses/components/kurs/course-assessment-cta";
import {
  TechnicalCourseAssessment,
  TechnicalCourseChapters,
  TechnicalCourseFigure,
  TechnicalCourseHead,
  TechnicalCourseLanding,
  TechnicalCourseSource,
} from "@/features/courses/components/technical-course-landing";
import {
  MatrixGridWidget,
  type MatrixGridWidgetProps,
} from "@/features/courses/widgets/components/tier-a/matrix-grid";
import { getAiNativeOperatorCourseCopy } from "@/features/courses/ai-native-operator/lib/course-copy";
import {
  getAiNativeOperatorLocaleRegistry,
  getAllLessons,
} from "@/features/courses/ai-native-operator/lib/data";
import { lessonHref, moduleHref } from "@/features/courses/ai-native-operator/lib/routes";
import {
  getCourseMeta,
  orderedModuleMetas,
} from "@/features/courses/ai-native-operator/lib/types";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { JsonLd, SITE_URL, type JsonLdGraph } from "@/lib/seo/json-ld";
import {
  buildTechnicalCourseJsonLd,
  buildTechnicalCourseMetadata,
  technicalCourseHref,
} from "@/features/courses/technical/routes";

const CANONICAL_PATH = "/kurse/open-source/ai-native-operator";
/** The lesson whose exercise the page shows. */
const FIGURE_LESSON_ID = "mindset/3";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  (await getAiNativeOperatorLocaleRegistry()).get(locale);
  const copy = getAiNativeOperatorCourseCopy(locale).landingMetadata;
  return buildTechnicalCourseMetadata({
    courseSlug: "ai-native-operator",
    locale,
    target: { kind: "landing" },
    title: copy.title,
    description: copy.description,
    availableContentLocales: contentLocalesForPath(CANONICAL_PATH),
  });
}

export default async function AiNativeOperatorLandingPage() {
  const locale = await getRequestLocale();
  const bundle = (await getAiNativeOperatorLocaleRegistry()).get(locale);
  const modules = orderedModuleMetas(locale);
  const courseMeta = getCourseMeta(locale);
  const copy = getAiNativeOperatorCourseCopy(locale).landing;
  const lessons = await getAllLessons(locale);
  const figureLesson = lessons.find(({ id }) => id === FIGURE_LESSON_ID);
  const matrix = figureLesson?.widgets?.find(
    ({ kind }) => kind === "matrix-grid",
  )?.props as MatrixGridWidgetProps | undefined;
  const landingHref = technicalCourseHref("ai-native-operator", locale, {
    kind: "landing",
  });
  const course = buildTechnicalCourseJsonLd({
    courseSlug: "ai-native-operator",
    locale,
    name: bundle.config.title,
    description: courseMeta.subtitle,
    teaches: modules.map((module) => module.name),
    timeRequired: "PT4H",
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
            item: `${SITE_URL}${landingHref}`,
          },
        ],
      },
      {
        ...courseNode,
        hasCourseInstance: {
          "@type": "CourseInstance",
          courseMode: "online",
          url: `${SITE_URL}${landingHref}`,
        },
      },
    ],
  };

  return (
    <>
      <JsonLd data={courseJsonLd} id="ai-native-operator-course-jsonld" />
      <TechnicalCourseLanding courseSlug="ai-native-operator" locale={locale}>
        <TechnicalCourseHead
          courseSlug="ai-native-operator"
          locale={locale}
          band="blue"
          title={copy.title}
          lead={copy.lead}
          facts={copy.facts}
          startHref={lessonHref("mindset", 1, locale)}
          units={lessons.map((lesson) => ({
            id: lesson.id,
            title: lesson.title,
            href: lessonHref(lesson.moduleId, lesson.lessonNumber, locale),
          }))}
          finish={{ href: "#final-assessment", label: copy.finish }}
          progressLabel={copy.progressLabel}
          unitLabel={copy.unitLabel}
        />

        {figureLesson && matrix ? (
          <TechnicalCourseFigure
            title={copy.figure.title}
            text={copy.figure.text}
            source={{
              href: lessonHref(
                figureLesson.moduleId,
                figureLesson.lessonNumber,
                locale,
              ),
              label: copy.figure.source,
            }}
          >
            <MatrixGridWidget {...matrix} locale={locale} />
          </TechnicalCourseFigure>
        ) : null}

        <div className={`${SITE_CONTAINER} pt-16 lg:pt-28`}>
          <CourseOutcomes
            title={copy.outcomesTitle}
            items={courseMeta.outcomes}
            wide
          />
        </div>

        <TechnicalCourseChapters
          courseSlug="ai-native-operator"
          locale={locale}
          id="syllabus"
          title={copy.modulesTitle}
          intro={copy.modulesIntro}
          rows={modules.map((module) => {
            const moduleLessons = lessons.filter(
              ({ moduleId }) => moduleId === module.id,
            );
            return {
              id: module.id,
              title: module.name,
              text: module.tagline,
              minutes: moduleLessons.reduce(
                (total, lesson) => total + lesson.durationMinutes,
                0,
              ),
              href: moduleHref(module.id, locale),
              unitIds: moduleLessons.map(({ id }) => id),
            };
          })}
        />

        <TechnicalCourseAssessment>
          <CourseAssessmentCta
            courseSlug="ai-native-operator"
            locale={locale}
          />
        </TechnicalCourseAssessment>

        <TechnicalCourseSource
          courseSlug="ai-native-operator"
          locale={locale}
        />
      </TechnicalCourseLanding>
    </>
  );
}
