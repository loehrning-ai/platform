import { CertificatePage } from "@/features/courses/components/kurs/certificate-page";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { resolveFoundationCourseContentLocale } from "@/features/courses/core/localization";

export default async function KiUndGesellschaftZertifikatPage() {
  const locale = resolveFoundationCourseContentLocale(
    "ki-und-gesellschaft",
    await getRequestLocale(),
  );
  return <CertificatePage courseSlug="ki-und-gesellschaft" locale={locale} />;
}
