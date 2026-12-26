import type { Metadata } from "next";
import { ReviewPage } from "@/features/tools/review/review-page";
import { TOOLS_PAGE_COPY } from "@/features/tools/page-copy";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return createPublicPageMetadata({ ...TOOLS_PAGE_COPY.review[locale], path: "/werkzeuge/fehler-finden", locale });
}

export default async function ReviewRoute() {
  return <ReviewPage locale={await getRequestLocale()} />;
}
