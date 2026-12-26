import type { Metadata } from "next";

import { CoursePage } from "@/features/courses/ai-native-firma/components/course-page";
import { COURSE, COURSE_PATH, lessonPath, LESSONS } from "@/features/courses/ai-native-firma/program";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import { buildLocaleAlternates, localizeHref } from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { JsonLd, SITE_URL } from "@/lib/seo/json-ld";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const localizedPath = localizeHref(COURSE_PATH, locale);
  return {
    ...createPublicPageMetadata({
      title: COURSE.title[locale],
      description: COURSE.description[locale],
      path: localizedPath,
      locale,
    }),
    alternates: {
      ...buildLocaleAlternates(COURSE_PATH, contentLocalesForPath(COURSE_PATH)),
      canonical: localizedPath,
    },
  };
}

export default async function CourseRoute() {
  const locale = await getRequestLocale();
  const url = (path: string) => `${SITE_URL}${localizeHref(path, locale)}`;
  return (
    <>
      <JsonLd
        id="ai-native-firma-jsonld"
        data={{
          "@context": "https://schema.org",
          "@type": "Course",
          name: COURSE.title[locale],
          description: COURSE.description[locale],
          url: url(COURSE_PATH),
          inLanguage: locale,
          isAccessibleForFree: true,
          provider: { "@type": "Organization", name: "loehrning.ai", url: SITE_URL },
          hasPart: LESSONS.map((lesson) => ({ "@type": "LearningResource", name: lesson.title[locale], url: url(lessonPath(lesson.slug)) })),
        }}
      />
      <CoursePage locale={locale} />
    </>
  );
}
