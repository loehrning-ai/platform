import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LessonPage } from "@/features/courses/ai-native-firma/components/lesson-page";
import { getLesson } from "@/features/courses/ai-native-firma/lessons";
import { COURSE, COURSE_PATH, lessonPath, LESSONS } from "@/features/courses/ai-native-firma/program";
import { contentLocalesForPath } from "@/lib/i18n/content-parity";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { JsonLd, SITE_URL } from "@/lib/seo/json-ld";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";
import { buildLocaleAlternates, localizeHref } from "@/lib/i18n/locale";

interface LessonRouteProps {
  readonly params: Promise<{ readonly lektion: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return LESSONS.filter((entry) => getLesson(entry.slug)).map((entry) => ({ lektion: entry.slug }));
}

export async function generateMetadata({ params }: LessonRouteProps): Promise<Metadata> {
  const { lektion } = await params;
  const entry = LESSONS.find((item) => item.slug === lektion);
  if (!entry) return {};
  const locale = await getRequestLocale();
  const path = lessonPath(entry.slug);
  const localizedPath = localizeHref(path, locale);
  return {
    ...createPublicPageMetadata({
      title: entry.title[locale],
      description: entry.summary[locale],
      path: localizedPath,
      locale,
    }),
    alternates: {
      ...buildLocaleAlternates(path, contentLocalesForPath(path)),
      canonical: localizedPath,
    },
  };
}

export default async function LessonRoute({ params }: LessonRouteProps) {
  const { lektion } = await params;
  const lesson = getLesson(lektion);
  const entry = LESSONS.find((item) => item.slug === lektion);
  if (!lesson || !entry) notFound();
  const locale = await getRequestLocale();
  const url = (path: string) => `${SITE_URL}${localizeHref(path, locale)}`;

  return (
    <>
      <JsonLd
        id="lesson-breadcrumb-jsonld"
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: COURSE.title[locale], item: url(COURSE_PATH) },
            { "@type": "ListItem", position: 2, name: entry.title[locale], item: url(lessonPath(entry.slug)) },
          ],
        }}
      />
      <LessonPage lesson={lesson} locale={locale} />
    </>
  );
}
