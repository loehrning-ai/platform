import { VerificationPage } from "@/features/courses/components/kurs/verification-page";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { resolveFoundationCourseContentLocale } from "@/features/courses/core/localization";

export default async function KiUndGesellschaftVerifizierungPage() {
  const locale = resolveFoundationCourseContentLocale(
    "ki-und-gesellschaft",
    await getRequestLocale(),
  );
  return <VerificationPage courseSlug="ki-und-gesellschaft" locale={locale} />;
}
