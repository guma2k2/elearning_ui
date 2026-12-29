"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type { PageResponse } from "@/types/api";
import type { AnswerLecture, QuestionLecture } from "@/types/learning";
import { TEACH_QUESTIONS_QUERY_KEY } from "@/utils/constants";
import { answerEndpoint } from "@/utils/user";

const PAGE_SIZE = 20;

export const questionsKey = (courseId: number) =>
  [...TEACH_QUESTIONS_QUERY_KEY, courseId] as const;

/** Without a section, it loads the questions of the whole course. */
export function useCourseQuestionsQuery(
  courseId: number,
  sectionId: number | undefined,
  enabled: boolean
) {
  return useInfiniteQuery({
    queryKey: [...questionsKey(courseId), { sectionId }],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const response = await axiosClient.get<PageResponse<QuestionLecture>>(
        sectionId === undefined
          ? `/question-lecture/course/${courseId}`
          : `/question-lecture/section/${sectionId}`,
        { params: { pageNum: pageParam, pageSize: PAGE_SIZE } }
      );
      return response.data;
    },
    getNextPageParam: ({ pageNumber, totalPages }) =>
      pageNumber + 1 < totalPages ? pageNumber + 1 : undefined,
    enabled,
  });
}

interface AnswerInput {
  questionId: number;
  /** Left out for a new answer. */
  answerId?: number;
  content: string;
}

export function useSaveAnswerMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ questionId, answerId, content }: AnswerInput) => {
      if (answerId === undefined) {
        await axiosClient.post("/user-answer", {
          questionLectureId: questionId,
          content,
        });
      } else {
        await axiosClient.put(`/user-answer/${answerId}`, { content });
      }
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: questionsKey(courseId) }),
  });
}

export function useDeleteAnswerMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, user }: AnswerLecture) =>
      axiosClient.delete(`${answerEndpoint(user.role)}/${id}`),
    // Also after an error, because someone else may have deleted it first.
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: questionsKey(courseId) }),
  });
}
