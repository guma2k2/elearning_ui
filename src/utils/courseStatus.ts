import type { BadgeProps } from "@/components/ui/Badge";
import type { AdminCourse } from "@/types/course";
import { COURSE_STATUS } from "@/utils/constants";

export type CourseStage = "draft" | "needsChanges" | "inReview" | "onSale";

export const STAGE_BADGES: Record<CourseStage, BadgeProps["variant"]> = {
  draft: "secondary",
  needsChanges: "destructive",
  inReview: "warning",
  onSale: "success",
};

/** The API has one status for drafts and for courses that an admin refused. */
export function getCourseStage({
  status,
  reason,
}: Pick<AdminCourse, "status" | "reason">): CourseStage {
  switch (status) {
    case COURSE_STATUS.PUBLISHED:
      return "onSale";
    case COURSE_STATUS.UNDER_REVIEW:
      return "inReview";
    case COURSE_STATUS.UNPUBLISHED:
      return reason ? "needsChanges" : "draft";
  }
}

export function wasEditedAfterReview({
  contentUpdatedAt,
  reviewedAt,
}: AdminCourse): boolean {
  if (!contentUpdatedAt) return false;
  return !reviewedAt || new Date(contentUpdatedAt) > new Date(reviewedAt);
}
