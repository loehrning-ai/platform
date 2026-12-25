import { VerificationPage } from "@/features/courses/components/kurs/verification-page";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { resolveFoundationCourseContentLocale } from "@/features/courses/core/localization";

export default async function AiNativeVerifizierungPage() {
  const locale = resolveFoundationCourseContentLocale(
    "ai-native",
    await getRequestLocale(),
  );
  return <VerificationPage courseSlug="ai-native" locale={locale} />;
}
