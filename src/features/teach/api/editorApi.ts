"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import type { CourseUpdatePayload } from "@/types/admin";
import type { AdminCourse } from "@/types/course";
import {
  COURSE_STATUS,
  DEFAULT_COURSE_LEVEL,
  STAFF_COURSES_QUERY_KEY,
} from "@/utils/constants";
import { uploadImage } from "@/utils/media";

const COURSE_CHANGED_CODES: readonly string[] = [
  API_ERROR_CODES.INVALID_COURSE_STATUS,
  API_ERROR_CODES.COURSE_UNDER_REVIEW,
  API_ERROR_CODES.COURSE_CONTENT_CHANGED,
  API_ERROR_CODES.SECTION_NOT_FOUND,
  API_ERROR_CODES.LECTURE_NOT_FOUND,
  API_ERROR_CODES.QUIZ_NOT_FOUND,
  API_ERROR_CODES.QUESTION_NOT_FOUND,
  API_ERROR_CODES.ANSWER_NOT_FOUND,
  API_ERROR_CODES.INVALID_CORRECT_ANSWERS,
];

const courseKey = (courseId: number) => ["admin", "course", courseId] as const;

const courseUrl = (courseId: number) => `/admin/courses/${courseId}`;

export async function fetchCourse(courseId: number): Promise<AdminCourse> {
  const response = await axiosClient.get<AdminCourse>(courseUrl(courseId));
  return response.data;
}

export function useEditedCourseQuery(courseId: number) {
  return useQuery({
    queryKey: courseKey(courseId),
    queryFn: () => fetchCourse(courseId),
    // An admin approves the version on the screen, so it is only replaced after
    // an action on this page.
    staleTime: Infinity,
    gcTime: 0,
  });
}

export function invalidateCourse(queryClient: QueryClient, courseId: number) {
  void queryClient.invalidateQueries({ queryKey: STAFF_COURSES_QUERY_KEY });
  return queryClient.invalidateQueries({ queryKey: courseKey(courseId) });
}

/** Loads the course again when someone else changed it first. */
export function reloadChangedCourse(
  queryClient: QueryClient,
  courseId: number,
  error: unknown
) {
  if (COURSE_CHANGED_CODES.includes(getApiErrorCode(error) ?? "")) {
    return invalidateCourse(queryClient, courseId);
  }
}

interface CourseChanges {
  changes: Partial<Omit<CourseUpdatePayload, "image">>;
  coverFile?: File;
}

export function useUpdateCourseMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ changes, coverFile }: CourseChanges) => {
      const image = coverFile ? await uploadImage(coverFile) : "";
      // The API replaces the whole course, so the rest is sent as it is stored now.
      const stored = await fetchCourse(courseId);
      const payload: CourseUpdatePayload = {
        title: stored.title,
        headline: stored.headline,
        description: stored.description,
        level: stored.level || DEFAULT_COURSE_LEVEL,
        categoryId: stored.categoryId,
        free: stored.free,
        price: stored.price,
        objectives: stored.objectives,
        requirements: stored.requirements,
        targetAudiences: stored.targetAudiences,
        ...changes,
        image,
      };
      await axiosClient.put(courseUrl(courseId), payload);
    },
    onSuccess: () => invalidateCourse(queryClient, courseId),
    onError: (error) => reloadChangedCourse(queryClient, courseId, error),
  });
}

type ReviewDecision =
  | { type: "approve"; contentUpdatedAt: string | null }
  | { type: "refuse"; reason: string };

export function useReviewMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (decision: ReviewDecision) =>
      axiosClient.put(
        `${courseUrl(courseId)}/status`,
        decision.type === "approve"
          ? {
              status: COURSE_STATUS.PUBLISHED,
              contentUpdatedAt: decision.contentUpdatedAt ?? undefined,
            }
          : { status: COURSE_STATUS.UNPUBLISHED, reason: decision.reason }
      ),
    onSuccess: () => invalidateCourse(queryClient, courseId),
    onError: (error) => reloadChangedCourse(queryClient, courseId, error),
  });
}
