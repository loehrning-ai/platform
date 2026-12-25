import type { CourseSlug } from "@/features/courses/core/types";
import { resolveCourseProjectMilestone } from "@/features/courses/projects/lib/milestone-manifest";
import { COURSE_PROJECT_STAGE_IDS } from "@/features/courses/projects/lib/types";

export const COURSE_PROJECT_STAGE_COUNT = COURSE_PROJECT_STAGE_IDS.length;

/**
 * Maps a canonical lesson through the shared authored milestone manifest.
 * Unknown or non-canonical entry points fail closed to Ground rather than
 * implying progress the learner has not established.
 */
export function getCourseProjectStageIndex(
  courseSlug: CourseSlug,
  lessonId: string,
): number {
  return resolveCourseProjectMilestone(courseSlug, lessonId)?.stageIndex ?? 0;
}
