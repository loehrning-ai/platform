import { ImageResponse } from "next/og";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { resolveFoundationCourseContentLocale } from "@/features/courses/core/localization";
import { COURSE_PLAKAT } from "@/lib/plakat/palettes";
import { CourseOgCard, courseOgFonts } from "../../lib/plakat/course-og-card";

export const alt = "KI-Führerschein / Everyday AI Literacy course on loehrning.ai";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The share card: course name, the page's own title, length and cost. */
export default async function Image() {
  const locale = resolveFoundationCourseContentLocale(
    "ki-fuehrerschein",
    await getRequestLocale(),
  );
  const copy =
    locale === "en"
      ? {
          caps: "Everyday AI Literacy",
          title: "Which data may go into an AI tool",
          subtitle: "A free course of eight lessons, about 45 minutes in total.",
          trailing: "/en/ki-fuehrerschein",
        }
      : {
          caps: "KI-Führerschein",
          title: "Welche Daten ins KI-Tool dürfen",
          subtitle: "Ein kostenloser Kurs mit acht Lektionen, zusammen etwa 45 Minuten.",
          trailing: "/ki-fuehrerschein",
        };

  return new ImageResponse(
    <CourseOgCard scene={COURSE_PLAKAT["ki-fuehrerschein"]} {...copy} />,
    { ...size, fonts: await courseOgFonts() },
  );
}
