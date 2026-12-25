import { DefCourseNotFoundState } from "@/features/courses/data-engineering-fundamentals/components/def-course-not-found-state";
import { getRequestLocale } from "@/lib/i18n/request-locale";

export default async function DataEngineeringFundamentalsNotFound() {
  return <DefCourseNotFoundState locale={await getRequestLocale()} />;
}
