import { WorkshopQuizPage } from "@/features/courses/components/kurs/workshop-quiz-page";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { resolveFoundationCourseContentLocale } from "@/features/courses/core/localization";

export default async function AiNativeQuizPage() {
  const locale = resolveFoundationCourseContentLocale(
    "ai-native",
    await getRequestLocale(),
  );
  return <WorkshopQuizPage courseSlug="ai-native" locale={locale} />;
}
