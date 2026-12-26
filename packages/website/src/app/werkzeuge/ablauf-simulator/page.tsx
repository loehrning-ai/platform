import type { Metadata } from "next";
import { toolsPageMetadata } from "@/features/tools/page-metadata";
import { SimulatorPage } from "@/features/tools/simulator/simulator-page";
import { toolGraph } from "@/features/tools/structured-data";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { JsonLd } from "@/lib/seo/json-ld";

export async function generateMetadata(): Promise<Metadata> {
  return toolsPageMetadata("simulator", "/werkzeuge/ablauf-simulator", await getRequestLocale());
}

export default async function SimulatorRoute() {
  const locale = await getRequestLocale();
  return (
    <>
      <JsonLd data={toolGraph("ablauf-simulator", locale)} id="ablauf-simulator-jsonld" />
      <SimulatorPage locale={locale} />
    </>
  );
}
