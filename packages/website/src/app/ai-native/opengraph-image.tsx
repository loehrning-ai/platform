import { ImageResponse } from "next/og";
import { getCourseMeta } from "@/features/courses/ai-native/lib/data";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { resolveFoundationCourseContentLocale } from "@/features/courses/core/localization";
import { COURSE_PLAKAT } from "@/lib/plakat/palettes";
import { CourseOgCard, courseOgFonts } from "../../lib/plakat/course-og-card";

export const alt = "Mit KI arbeiten / Working with AI on loehrning.ai";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The share card: course name, the page's own title, length and cost. */
export default async function Image() {
  const locale = resolveFoundationCourseContentLocale(
    "ai-native",
    await getRequestLocale(),
  );
  const { totalLessons } = getCourseMeta(locale);
  const copy =
    locale === "en"
      ? {
          caps: "Working with AI",
          title: "Measure first, then automate",
          subtitle: `A free course of ${totalLessons} lessons for any AI tool.`,
          trailing: "/en/ai-native",
          titleSize: 68,
        }
      : {
          caps: "Mit KI arbeiten",
          title: "Erst messen, dann automatisieren",
          subtitle: `Ein kostenloser Kurs für jedes KI-Werkzeug mit ${totalLessons} Lektionen.`,
          trailing: "/ai-native",
          titleSize: 68,
        };

  return new ImageResponse(
    <CourseOgCard scene={COURSE_PLAKAT["ai-native"]} {...copy} />,
    { ...size, fonts: await courseOgFonts() },
  );
}
