import { ImageResponse } from "next/og";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { resolveFoundationCourseContentLocale } from "@/features/courses/core/localization";
import { COURSE_PLAKAT } from "@/lib/plakat/palettes";
import { CourseOgCard, courseOgFonts } from "../../lib/plakat/course-og-card";

export const alt =
  "KI und Gesellschaft / AI and Society course on loehrning.ai";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The share card: course name, the page's own title, length and cost. */
export default async function Image() {
  const locale = resolveFoundationCourseContentLocale(
    "ki-und-gesellschaft",
    await getRequestLocale(),
  );
  const copy =
    locale === "en"
      ? {
          caps: "AI and Society",
          title: "Check jobs figures, fakes and fairness",
          subtitle: "A free course of eight lessons, about 40 minutes in total.",
          trailing: "/en/ki-und-gesellschaft",
          titleSize: 68,
        }
      : {
          caps: "KI und Gesellschaft",
          title: "Jobzahlen, Fakes und Fairness prüfen",
          subtitle: "Ein kostenloser Kurs mit acht Lektionen, zusammen etwa 40 Minuten.",
          trailing: "/ki-und-gesellschaft",
          titleSize: 68,
        };

  return new ImageResponse(
    <CourseOgCard scene={COURSE_PLAKAT["ki-und-gesellschaft"]} {...copy} />,
    { ...size, fonts: await courseOgFonts() },
  );
}
