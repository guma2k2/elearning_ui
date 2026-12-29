"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateCourse } from "@/hooks/useStaffCourseMutations";
import { axiosClient } from "@/services/axiosClient";
import { COURSE_STATUS } from "@/utils/constants";

export function useTakeOffSaleMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) =>
      axiosClient.put(`/admin/courses/${courseId}/status`, {
        status: COURSE_STATUS.UNPUBLISHED,
        reason,
      }),
    // Also after an error, because someone else may have changed it first.
    onSettled: () => invalidateCourse(queryClient, courseId),
  });
}
