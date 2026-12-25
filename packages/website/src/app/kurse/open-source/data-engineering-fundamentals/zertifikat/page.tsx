import { CertificatePage } from "@/features/courses/components/kurs/certificate-page";
import { getDefLocaleRegistry } from "@/features/courses/data-engineering-fundamentals/lib/content";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export default async function DataEngineeringFundamentalsZertifikatPage() {
  const locale = await getRequestLocale();
  (await getDefLocaleRegistry()).get(locale);
  return (
    <CertificatePage
      courseSlug="data-engineering-fundamentals"
      locale={locale}
    />
  );
}
