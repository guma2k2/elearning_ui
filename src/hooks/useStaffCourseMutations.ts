"use client";

import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type { CourseCreateInput } from "@/types/admin";
import { STAFF_COURSES_QUERY_KEY } from "@/utils/constants";

export const staffCourseKey = (courseId: number) =>
  ["admin", "course", courseId] as const;

export function invalidateCourse(queryClient: QueryClient, courseId: number) {
  void queryClient.invalidateQueries({ queryKey: STAFF_COURSES_QUERY_KEY });
  return queryClient.invalidateQueries({ queryKey: staffCourseKey(courseId) });
}

export function useCreateCourseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CourseCreateInput) =>
      axiosClient.post("/admin/courses", input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: STAFF_COURSES_QUERY_KEY });
    },
  });
}

export type CourseAction = "submit" | "cancel" | "stopSelling" | "delete";

function sendCourseAction(courseId: number, action: CourseAction) {
  const url = `/admin/courses/${courseId}`;
  switch (action) {
    case "submit":
      return axiosClient.post(`${url}/submit`);
    case "cancel":
    case "stopSelling":
      return axiosClient.post(`${url}/unpublish`);
    case "delete":
      return axiosClient.delete(url);
  }
}

export function useCourseActionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ courseId, action }: { courseId: number; action: CourseAction }) =>
      sendCourseAction(courseId, action),
    // Also after an error, because someone else may have changed it first.
    onSettled: (_data, _error, { courseId }) =>
      invalidateCourse(queryClient, courseId),
  });
}
