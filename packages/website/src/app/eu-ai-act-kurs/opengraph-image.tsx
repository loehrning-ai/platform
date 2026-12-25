import { ImageResponse } from "next/og";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { resolveFoundationCourseContentLocale } from "@/features/courses/core/localization";
import { COURSE_PLAKAT } from "@/lib/plakat/palettes";
import { CourseOgCard, courseOgFonts } from "../../lib/plakat/course-og-card";

export const alt = "EU AI Act Kurs / EU AI Act course on loehrning.ai";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The share card: course name, the page's own title, length and cost. */
export default async function Image() {
  const locale = resolveFoundationCourseContentLocale(
    "eu-ai-act-kurs",
    await getRequestLocale(),
  );
  const copy =
    locale === "en"
      ? {
          caps: "EU AI Act Course",
          title: "Roles, risks and duties under the EU AI Act",
          subtitle: "A free course of ten lessons, about an hour in total.",
          trailing: "/en/eu-ai-act-kurs",
          titleSize: 68,
        }
      : {
          caps: "EU AI Act Kurs",
          title: "Rollen, Risiken und Pflichten im EU AI Act",
          subtitle: "Ein kostenloser Kurs mit zehn Lektionen, zusammen etwa eine Stunde.",
          trailing: "/eu-ai-act-kurs",
          titleSize: 68,
        };

  return new ImageResponse(
    <CourseOgCard scene={COURSE_PLAKAT["eu-ai-act-kurs"]} {...copy} />,
    { ...size, fonts: await courseOgFonts() },
  );
}
