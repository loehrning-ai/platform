import { CertificatePage } from "@/features/courses/components/kurs/certificate-page";
import { getDsLocaleRegistry } from "@/features/courses/data-science/lib/content";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export default async function DataScienceZertifikatPage() {
  const locale = await getRequestLocale();
  (await getDsLocaleRegistry()).get(locale);
  return <CertificatePage courseSlug="data-science" locale={locale} />;
}
