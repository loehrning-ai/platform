"use client";

import { AiNativeOperatorCourseErrorState } from "@/features/courses/ai-native-operator/components/course-error-state";

export default function AiNativeOperatorLessonError({
  error,
  reset,
}: {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}) {
  return (
    <AiNativeOperatorCourseErrorState
      error={error}
      reset={reset}
      kind="lesson"
      boundary="ai-native-operator-lesson"
    />
  );
}
