"use client";

import { useMessages } from "@/i18n/LanguageProvider";
import type { CourseListItem } from "@/types/course";
import { formatTotalDuration } from "@/utils/format";

interface CourseFactsProps {
  course: CourseListItem;
}

/** The length and the number of lessons. */
export function CourseFacts({ course }: CourseFactsProps) {
  const { durationUnits, lessons } = useMessages().course;
  const duration = course.totalDurationCourse
    ? `${formatTotalDuration(course.totalDurationCourse, durationUnits)}, `
    : "";

  return <>{duration + lessons(course.totalLectures)}</>;
}
