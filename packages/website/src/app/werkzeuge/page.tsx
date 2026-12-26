import type { Metadata } from "next";
import { ToolsHubPage } from "@/features/tools/hub/hub-page";
import { TOOLS_PAGE_COPY } from "@/features/tools/page-copy";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return createPublicPageMetadata({ ...TOOLS_PAGE_COPY.hub[locale], path: "/werkzeuge", locale });
}

export default async function ToolsRoute() {
  return <ToolsHubPage locale={await getRequestLocale()} />;
}
