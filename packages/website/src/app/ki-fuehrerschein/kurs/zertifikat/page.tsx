import { CertificatePage } from "@/features/courses/components/kurs/certificate-page";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { resolveFoundationCourseContentLocale } from "@/features/courses/core/localization";

export default async function KiFuehrerscheinZertifikatPage() {
  const locale = resolveFoundationCourseContentLocale(
    "ki-fuehrerschein",
    await getRequestLocale(),
  );
  return <CertificatePage courseSlug="ki-fuehrerschein" locale={locale} />;
}
