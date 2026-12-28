"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { learningKeys } from "@/features/learning/api/learningKeys";
import { axiosClient } from "@/services/axiosClient";
import { getApiErrorMessage, type PageResponse } from "@/types/api";
import type { LearningCourseItem } from "@/types/cart";
import type {
  AnswerLecture,
  AnswerLecturePost,
  CourseLearnResponse,
  LearningLecturePost,
  LearningQuizPost,
  Note,
  NotePost,
  NotePut,
  QuestionLecture,
  QuestionLecturePost,
} from "@/types/learning";
import { answerEndpoint } from "@/utils/user";

export function useCourseLearnQuery(slug: string) {
  return useQuery({
    queryKey: learningKeys.courseBySlug(slug),
    queryFn: async () => {
      const response = await axiosClient.get<CourseLearnResponse>(
        `/courses/${encodeURIComponent(slug)}/learn`
      );
      return response.data.course;
    },
  });
}

export function useCourseProgressQuery(slug: string, enabled: boolean) {
  return useQuery({
    queryKey: learningKeys.myLearning(),
    queryFn: async () => {
      const response = await axiosClient.get<LearningCourseItem[]>(
        "/learning-course/student"
      );
      return response.data;
    },
    select: (items) =>
      items.find((item) => item.course.slug === slug)?.percentFinished ?? 0,
    enabled,
  });
}

export function useSaveLectureProgressMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LearningLecturePost) =>
      axiosClient.post("/learning-lectures", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: learningKeys.myLearning(),
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to save lecture progress."));
    },
  });
}

export function useSaveQuizProgressMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LearningQuizPost) =>
      axiosClient.post("/learning-quizzes", payload),
    onSuccess: () => {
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

// The API reads "second" as a number but returns it as a string.
type NoteResponse = Omit<Note, "second"> & { second: string };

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
      const response = await axiosClient.get<NoteResponse[]>(url);
      return response.data.map((note): Note => ({
        ...note,
        second: Number(note.second),
      }));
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
    mutationFn: (payload: NotePut) => axiosClient.put("/notes", payload),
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
  return useInfiniteQuery({
    queryKey: learningKeys.questions(scope, targetId ?? 0),
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const url =
        scope === "lecture"
          ? `/question-lecture/lectures/${targetId}`
          : scope === "section"
            ? `/question-lecture/section/${targetId}`
            : `/question-lecture/course/${targetId}`;
      const response = await axiosClient.get<PageResponse<QuestionLecture>>(
        url,
        { params: { pageNum: pageParam } }
      );
      return response.data;
    },
    getNextPageParam: (lastPage) =>
      lastPage.pageNumber + 1 < lastPage.totalPages
        ? lastPage.pageNumber + 1
        : undefined,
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
    mutationFn: ({ role, ...payload }: AnswerLecturePost & { role: string }) =>
      axiosClient.post(answerEndpoint(role), payload),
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
    mutationFn: (answer: AnswerLecture) =>
      axiosClient.delete(`${answerEndpoint(answer.user.role)}/${answer.id}`),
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
