import { CertificatePage } from "@/features/courses/components/kurs/certificate-page";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { resolveFoundationCourseContentLocale } from "@/features/courses/core/localization";

export default async function EuAiActZertifikatPage() {
  const locale = resolveFoundationCourseContentLocale(
    "eu-ai-act-kurs",
    await getRequestLocale(),
  );
  return <CertificatePage courseSlug="eu-ai-act-kurs" locale={locale} />;
}
