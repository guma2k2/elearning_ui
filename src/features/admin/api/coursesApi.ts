"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import {
  VIEW_QUERIES,
  type CourseView,
} from "@/features/admin/courseFilters";
import { invalidateCourse } from "@/hooks/useStaffCourseMutations";
import { useStaffCoursesQuery } from "@/hooks/useStaffCoursesQuery";
import { axiosClient } from "@/services/axiosClient";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import type { AdminCourse } from "@/types/course";
import { COURSE_STATUS } from "@/utils/constants";

/** The API has no request for a number alone. */
export function useCourseCountQuery(view: CourseView) {
  return useStaffCoursesQuery({
    ...VIEW_QUERIES[view],
    pageNum: 0,
    pageSize: 1,
  });
}

const checkedCourseKey = (courseId: number) =>
  ["admin", "course-check", courseId] as const;

/** The course as the admin reads it on the check page. */
export function useCheckedCourseQuery(courseId: number) {
  return useQuery({
    queryKey: checkedCourseKey(courseId),
    queryFn: async () => {
      const response = await axiosClient.get<AdminCourse>(
        `/admin/courses/${courseId}`
      );
      return response.data;
    },
    // An admin approves the version on the screen, so nothing else replaces it.
    staleTime: Infinity,
    gcTime: 0,
  });
}

function reloadCheckedCourse(queryClient: QueryClient, courseId: number) {
  void invalidateCourse(queryClient, courseId);
  return queryClient.invalidateQueries({
    queryKey: checkedCourseKey(courseId),
  });
}

/** After a newer version of the content, only the admin may load the page again. */
function handleStatusError(
  queryClient: QueryClient,
  courseId: number,
  error: unknown
) {
  const code = getApiErrorCode(error);
  return code === API_ERROR_CODES.INVALID_COURSE_STATUS ||
    code === API_ERROR_CODES.COURSE_NOT_FOUND
    ? reloadCheckedCourse(queryClient, courseId)
    : invalidateCourse(queryClient, courseId);
}

/** Puts a course on sale, or marks the changes of one on sale as checked. */
export function useApproveCourseMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (contentUpdatedAt: string | null) =>
      axiosClient.put(`/admin/courses/${courseId}/status`, {
        status: COURSE_STATUS.PUBLISHED,
        contentUpdatedAt: contentUpdatedAt ?? undefined,
      }),
    onSuccess: () => reloadCheckedCourse(queryClient, courseId),
    onError: (error) => handleStatusError(queryClient, courseId, error),
  });
}

/** Sends a course back to its instructor, or takes it off sale. */
export function useRefuseCourseMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) =>
      axiosClient.put(`/admin/courses/${courseId}/status`, {
        status: COURSE_STATUS.UNPUBLISHED,
        reason,
      }),
    onSuccess: () => reloadCheckedCourse(queryClient, courseId),
    onError: (error) => handleStatusError(queryClient, courseId, error),
  });
}
