"use client";

import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import {
  invalidateCourse,
  reloadChangedCourse,
} from "@/features/teach/api/editorApi";
import { axiosClient } from "@/services/axiosClient";
import { getApiErrorMessage } from "@/types/api";
import type { QuestionPost, QuizPost, SectionPost } from "@/types/admin";

export function handleCourseError(
  queryClient: QueryClient,
  courseId: number,
  error: unknown,
  fallback: string
) {
  toast.error(getApiErrorMessage(error, fallback));
  return reloadChangedCourse(queryClient, courseId, error);
}

export function useSaveSectionMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: SectionPost }) =>
      id
        ? axiosClient.put(`/admin/sections/${id}`, payload)
        : axiosClient.post("/admin/sections", payload),
    onSuccess: () => {
      void invalidateCourse(queryClient, courseId);
      toast.success("Section saved.");
    },
    onError: (err) =>
      handleCourseError(queryClient, courseId, err, "Unable to save section."),
  });
}

export function useSaveQuizMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: QuizPost }) =>
      id
        ? axiosClient.put(`/admin/quizzes/${id}`, payload)
        : axiosClient.post("/admin/quizzes", payload),
    onSuccess: () => {
      void invalidateCourse(queryClient, courseId);
      toast.success("Quiz saved.");
    },
    onError: (err) =>
      handleCourseError(queryClient, courseId, err, "Unable to save quiz."),
  });
}

export function useSaveQuestionMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: QuestionPost }) =>
      id
        ? axiosClient.put(`/admin/questions/${id}`, payload)
        : axiosClient.post("/admin/questions", payload),
    onSuccess: () => {
      void invalidateCourse(queryClient, courseId);
      toast.success("Question saved.");
    },
    onError: (err) =>
      handleCourseError(queryClient, courseId, err, "Unable to save question."),
  });
}
