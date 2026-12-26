import type { Metadata } from "next";
import { toolsPageMetadata } from "@/features/tools/page-metadata";
import { ReviewPage } from "@/features/tools/review/review-page";
import { toolGraph } from "@/features/tools/structured-data";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { JsonLd } from "@/lib/seo/json-ld";

export async function generateMetadata(): Promise<Metadata> {
  return toolsPageMetadata("review", "/werkzeuge/fehler-finden", await getRequestLocale());
}

export default async function ReviewRoute() {
  const locale = await getRequestLocale();
  return (
    <>
      <JsonLd data={toolGraph("fehler-finden", locale)} id="fehler-finden-jsonld" />
      <ReviewPage locale={locale} />
    </>
  );
}
