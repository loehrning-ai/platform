import { WorkshopQuizPage } from "@/features/courses/components/kurs/workshop-quiz-page";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { resolveFoundationCourseContentLocale } from "@/features/courses/core/localization";

export default async function EuAiActQuizPage() {
  const locale = resolveFoundationCourseContentLocale(
    "eu-ai-act-kurs",
    await getRequestLocale(),
  );
  return <WorkshopQuizPage courseSlug="eu-ai-act-kurs" locale={locale} />;
}
