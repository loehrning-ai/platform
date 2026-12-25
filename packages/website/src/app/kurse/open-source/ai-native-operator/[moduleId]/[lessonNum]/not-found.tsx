import { AiNativeOperatorCourseNotFoundState } from "@/features/courses/ai-native-operator/components/course-not-found-state";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export default async function AiNativeOperatorLessonNotFound() {
  return (
    <AiNativeOperatorCourseNotFoundState
      locale={await getRequestLocale()}
      kind="lesson"
    />
  );
}
