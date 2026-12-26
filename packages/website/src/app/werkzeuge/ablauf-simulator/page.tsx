import type { Metadata } from "next";
import { SimulatorPage } from "@/features/tools/simulator/simulator-page";
import { TOOLS_PAGE_COPY } from "@/features/tools/page-copy";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { createPublicPageMetadata } from "@/lib/seo/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return createPublicPageMetadata({ ...TOOLS_PAGE_COPY.simulator[locale], path: "/werkzeuge/ablauf-simulator", locale });
}

export default async function SimulatorRoute() {
  return <SimulatorPage locale={await getRequestLocale()} />;
}
