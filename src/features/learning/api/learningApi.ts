"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { learningKeys } from "@/features/learning/api/learningKeys";
import { axiosClient } from "@/services/axiosClient";
import { getApiErrorMessage } from "@/types/api";
import type { Course } from "@/types/course";
import type {
  AnswerLecturePost,
  LearningLecturePost,
  LearningQuizPost,
  Note,
  NotePost,
  QuestionLecture,
  QuestionLecturePost,
} from "@/types/learning";

export function useCourseLearnQuery(slug: string) {
  return useQuery({
    queryKey: learningKeys.courseBySlug(slug),
    queryFn: async () => {
      const response = await axiosClient.get<Course>(
        `/courses/${encodeURIComponent(slug)}/learn`
      );
      return response.data;
    },
  });
}

export function useSaveLectureProgressMutation(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LearningLecturePost) =>
      axiosClient.post("/learning-lectures", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: learningKeys.courseBySlug(slug),
      });
      void queryClient.invalidateQueries({
        queryKey: learningKeys.myLearning(),
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to save lecture progress."));
    },
  });
}

export function useSaveQuizProgressMutation(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LearningQuizPost) =>
      axiosClient.post("/learning-quizzes", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: learningKeys.courseBySlug(slug),
      });
      void queryClient.invalidateQueries({
        queryKey: learningKeys.myLearning(),
      });
      toast.success("Quiz marked complete.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to save quiz progress."));
    },
  });
}

export function useNotesQuery(
  scope: "course" | "section",
  targetId?: number
) {
  return useQuery({
    queryKey: learningKeys.notes(scope, targetId ?? 0),
    queryFn: async () => {
      const url =
        scope === "course"
          ? `/notes/course/${targetId}`
          : `/notes/section/${targetId}`;
      const response = await axiosClient.get<Note[]>(url);
      return response.data;
    },
    enabled: targetId !== undefined,
  });
}

export function useCreateNoteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: NotePost) => axiosClient.post("/notes", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [...learningKeys.all, "notes"],
      });
      toast.success("Note saved.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to save note."));
    },
  });
}

export function useUpdateNoteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: NotePost) => axiosClient.put("/notes", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [...learningKeys.all, "notes"],
      });
      toast.success("Note updated.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to update note."));
    },
  });
}

export function useDeleteNoteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (noteId: number) => axiosClient.delete(`/notes/${noteId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [...learningKeys.all, "notes"],
      });
      toast.success("Note deleted.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to delete note."));
    },
  });
}

export function useLectureQuestionsQuery(
  scope: "lecture" | "section" | "course",
  targetId?: number
) {
  return useQuery({
    queryKey: learningKeys.questions(scope, targetId ?? 0),
    queryFn: async () => {
      const url =
        scope === "lecture"
          ? `/question-lecture/lectures/${targetId}`
          : scope === "section"
            ? `/question-lecture/section/${targetId}`
            : `/question-lecture/course/${targetId}`;
      const response = await axiosClient.get<QuestionLecture[]>(url);
      return response.data;
    },
    enabled: targetId !== undefined,
  });
}

export function useCreateQuestionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: QuestionLecturePost) =>
      axiosClient.post("/question-lecture", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [...learningKeys.all, "questions"],
      });
      toast.success("Question posted.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to post question."));
    },
  });
}

export function useDeleteQuestionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (questionId: number) =>
      axiosClient.delete(`/question-lecture/${questionId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [...learningKeys.all, "questions"],
      });
      toast.success("Question deleted.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to delete question."));
    },
  });
}

export function useCreateAnswerMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AnswerLecturePost) =>
      axiosClient.post("/student-answer", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [...learningKeys.all, "questions"],
      });
      toast.success("Reply posted.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to post reply."));
    },
  });
}

export function useDeleteAnswerMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (answerId: number) =>
      axiosClient.delete(`/student-answer/${answerId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [...learningKeys.all, "questions"],
      });
      toast.success("Reply deleted.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to delete reply."));
    },
  });
}
