import type { Metadata } from "next";
import { CrmPage } from "@/features/tools/crm/crm-page";
import { toolsPageMetadata } from "@/features/tools/page-metadata";
import { toolGraph } from "@/features/tools/structured-data";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { JsonLd } from "@/lib/seo/json-ld";

export async function generateMetadata(): Promise<Metadata> {
  return toolsPageMetadata("crm", "/werkzeuge/eigenes-crm", await getRequestLocale());
}

export default async function CrmRoute() {
  const locale = await getRequestLocale();
  return (
    <>
      <JsonLd data={toolGraph("eigenes-crm", locale)} id="eigenes-crm-jsonld" />
      <CrmPage locale={locale} />
    </>
  );
}
