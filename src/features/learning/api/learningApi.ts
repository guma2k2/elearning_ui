"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { learningKeys } from "@/features/learning/api/learningKeys";
import { useMessages } from "@/i18n/LanguageProvider";
import { axiosClient } from "@/services/axiosClient";
import { saveLectureProgress } from "@/services/lectureProgress";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
  type PageResponse,
} from "@/types/api";
import type { LearningCourseItem } from "@/types/cart";
import type {
  AnswerLecture,
  AnswerLecturePost,
  CourseLearnResponse,
  LearnLecture,
  Note,
  NotePost,
  NotePut,
  QuestionLecture,
  QuestionLecturePost,
  QuizAttemptPost,
  QuizAttemptResult,
  VideoLink,
} from "@/types/learning";
import { answerEndpoint } from "@/utils/user";

export function useCourseLearnQuery(slug: string) {
  return useQuery({
    queryKey: learningKeys.courseBySlug(slug),
    queryFn: async () => {
      const response = await axiosClient.get<CourseLearnResponse>(
        `/courses/${encodeURIComponent(slug)}/learn`
      );
      return response.data;
    },
    // The start position must be the latest one, never one from the cache.
    gcTime: 0,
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

export function useVideoLinkQuery(lectureId: number) {
  return useQuery({
    queryKey: learningKeys.videoLink(lectureId),
    queryFn: async () => {
      const response = await axiosClient.get<VideoLink>(
        `/lectures/${lectureId}/video`
      );
      return response.data;
    },
    // A new link would restart the video, so it is only replaced on request.
    staleTime: Infinity,
    // Links expire, so none is kept for the next time the lecture is opened.
    gcTime: 0,
  });
}

/** Puts the progress of a lecture into the loaded course. */
export function useUpdateLecture(slug: string) {
  const queryClient = useQueryClient();

  return (
    lectureId: number,
    changes: Partial<Pick<LearnLecture, "finished" | "watchingSecond">>
  ) => {
    let wasFinished = false;
    queryClient.setQueryData<CourseLearnResponse>(
      learningKeys.courseBySlug(slug),
      (data) =>
        data && {
          ...data,
          course: {
            ...data.course,
            sections: data.course.sections.map((section) => ({
              ...section,
              curriculums: section.curriculums.map((item) => {
                if (item.type !== "lecture" || item.id !== lectureId) {
                  return item;
                }
                wasFinished = item.finished;
                return { ...item, ...changes };
              }),
            })),
          },
        }
    );
    if (changes.finished && !wasFinished) {
      void queryClient.invalidateQueries({
        queryKey: learningKeys.myLearning(),
      });
    }
  };
}

/** Only for a lecture without a video: the API decides when a video is finished. */
export function useFinishLectureMutation(slug: string) {
  const updateLecture = useUpdateLecture(slug);
  const { apiErrors, learning } = useMessages();

  return useMutation({
    mutationFn: (lectureId: number) =>
      saveLectureProgress({ lectureId, watchingSecond: 0, finished: true }),
    onSuccess: ({ finished }, lectureId) => {
      updateLecture(lectureId, { finished });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, learning.markFailed, apiErrors));
    },
  });
}

const QUIZ_CHANGED_CODES: readonly (string | undefined)[] = [
  API_ERROR_CODES.QUESTION_NOT_FOUND,
  API_ERROR_CODES.ANSWER_NOT_FOUND,
];

export function isQuizChangedError(error: unknown): boolean {
  return QUIZ_CHANGED_CODES.includes(getApiErrorCode(error));
}

export function useSubmitQuizMutation(slug: string, quizId: number) {
  const queryClient = useQueryClient();
  const { apiErrors } = useMessages();
  const reloadCourse = () =>
    void queryClient.invalidateQueries({
      queryKey: learningKeys.courseBySlug(slug),
    });

  return useMutation({
    mutationFn: async (payload: QuizAttemptPost) => {
      const response = await axiosClient.post<QuizAttemptResult>(
        `/learning-quizzes/${quizId}/attempts`,
        payload
      );
      return response.data;
    },
    onSuccess: () => {
      reloadCourse();
      void queryClient.invalidateQueries({
        queryKey: learningKeys.myLearning(),
      });
    },
    onError: (error) => {
      // Loading again removes the quiz from the page, so its own message would go too.
      if (getApiErrorCode(error) === API_ERROR_CODES.QUIZ_NOT_FOUND) {
        toast.error(apiErrors.quiz_not_found);
        reloadCourse();
      } else if (isQuizChangedError(error)) {
        reloadCourse();
      }
    },
  });
}

// The API reads "second" as a number but returns it as a string.
type NoteResponse = Omit<Note, "second"> & { second: string };

export type NoteScope = "course" | "section";

export function useNotesQuery(scope: NoteScope, targetId: number) {
  return useQuery({
    queryKey: learningKeys.notes(scope, targetId),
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
  });
}

export function useCreateNoteMutation() {
  const queryClient = useQueryClient();
  const { notes: texts } = useMessages();

  return useMutation({
    mutationFn: (payload: NotePost) => axiosClient.post("/notes", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [...learningKeys.all, "notes"],
      });
      toast.success(texts.saved);
    },
  });
}

export function useUpdateNoteMutation() {
  const queryClient = useQueryClient();
  const { notes: texts } = useMessages();

  return useMutation({
    mutationFn: (payload: NotePut) => axiosClient.put("/notes", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [...learningKeys.all, "notes"],
      });
      toast.success(texts.saved);
    },
  });
}

export function useDeleteNoteMutation() {
  const queryClient = useQueryClient();
  const { apiErrors, notes: texts } = useMessages();

  return useMutation({
    mutationFn: (noteId: number) => axiosClient.delete(`/notes/${noteId}`),
    onSuccess: () => {
      toast.success(texts.deleted);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, texts.deleteFailed, apiErrors));
    },
    // Also after an error, because someone else may have deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: [...learningKeys.all, "notes"],
      });
    },
  });
}

export type QuestionScope = "lecture" | "section" | "course";

export function useLectureQuestionsQuery(
  scope: QuestionScope,
  targetId: number
) {
  return useInfiniteQuery({
    queryKey: learningKeys.questions(scope, targetId),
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
  });
}

export function useCreateQuestionMutation() {
  const queryClient = useQueryClient();
  const { questions: texts } = useMessages();

  return useMutation({
    mutationFn: (payload: QuestionLecturePost) =>
      axiosClient.post("/question-lecture", payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [...learningKeys.all, "questions"],
      });
      toast.success(texts.posted);
    },
  });
}

export function useDeleteQuestionMutation() {
  const queryClient = useQueryClient();
  const { apiErrors, questions: texts } = useMessages();

  return useMutation({
    mutationFn: (questionId: number) =>
      axiosClient.delete(`/question-lecture/${questionId}`),
    onSuccess: () => {
      toast.success(texts.questionDeleted);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, texts.deleteFailed, apiErrors));
    },
    // Also after an error, because someone else may have deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: [...learningKeys.all, "questions"],
      });
    },
  });
}

export function useCreateAnswerMutation() {
  const queryClient = useQueryClient();
  const { questions: texts } = useMessages();

  return useMutation({
    mutationFn: ({ role, ...payload }: AnswerLecturePost & { role: string }) =>
      axiosClient.post(answerEndpoint(role), payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [...learningKeys.all, "questions"],
      });
      toast.success(texts.answerPosted);
    },
  });
}

export function useDeleteAnswerMutation() {
  const queryClient = useQueryClient();
  const { apiErrors, questions: texts } = useMessages();

  return useMutation({
    mutationFn: (answer: AnswerLecture) =>
      axiosClient.delete(`${answerEndpoint(answer.user.role)}/${answer.id}`),
    onSuccess: () => {
      toast.success(texts.answerDeleted);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, texts.deleteFailed, apiErrors));
    },
    // Also after an error, because someone else may have deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: [...learningKeys.all, "questions"],
      });
    },
  });
}
