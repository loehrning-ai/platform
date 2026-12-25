import { ImageResponse } from "next/og";
import { COURSE_HUB_COPY } from "@/features/courses/catalog/course-hub-copy";
import { ALL_COURSE_CATALOG } from "@/features/courses/catalog/catalog";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { localizeHref } from "@/lib/i18n/locale";
import { COURSE_PLAKAT } from "@/lib/plakat/palettes";
import { CatalogOgCard, courseOgFonts } from "../../lib/plakat/course-og-card";

export const alt =
  "loehrning.ai course catalog: AI foundations, visual learning, and applied workshops in German and English";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The page's title and how many courses there are, beside four posters. */
export default async function Image() {
  const locale = await getRequestLocale();
  const copy = COURSE_HUB_COPY[locale];

  return new ImageResponse(
    <CatalogOgCard
      title={copy.heading}
      titleSize={66}
      subtitle={copy.kicker(ALL_COURSE_CATALOG.length).replace(" · ", ", ")}
      trailing={localizeHref("/kurse", locale)}
      posters={[
        COURSE_PLAKAT["ki-fuehrerschein"],
        COURSE_PLAKAT["ai-native-operator"],
        COURSE_PLAKAT["data-science"],
        COURSE_PLAKAT["ki-und-gesellschaft"],
      ]}
    />,
    { ...size, fonts: await courseOgFonts() },
  );
}
