"use client";

import { DsCourseErrorState } from "@/features/courses/data-science/components/ds-course-error-state";

export default function DataScienceError({
  error,
  reset,
}: {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}) {
  return (
    <DsCourseErrorState
      error={error}
      reset={reset}
      boundary="data-science-course"
    />
  );
}
