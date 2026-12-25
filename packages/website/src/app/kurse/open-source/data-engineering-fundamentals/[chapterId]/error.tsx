"use client";

import { DefCourseErrorState } from "@/features/courses/data-engineering-fundamentals/components/def-course-error-state";

export default function ChapterError({
  error,
  reset,
}: {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}) {
  return (
    <DefCourseErrorState
      error={error}
      reset={reset}
      boundary="data-engineering-chapter"
    />
  );
}
