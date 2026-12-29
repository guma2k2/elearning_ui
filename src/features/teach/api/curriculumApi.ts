"use client";

import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  fetchCourse,
  reloadChangedCourse,
} from "@/features/teach/api/editorApi";
import { applyOrder, type ContentOrder } from "@/features/teach/contentOrder";
import type { UploadedVideo } from "@/features/teach/hooks/useVideoUpload";
import { invalidateCourse } from "@/hooks/useStaffCourseMutations";
import { axiosClient } from "@/services/axiosClient";
import type {
  LecturePost,
  QuestionPost,
  QuizPost,
  SectionPost,
} from "@/types/admin";
import type {
  Answer,
  CurriculumItem,
  LectureItem,
  Question,
  QuizItem,
  Section,
} from "@/types/course";

const CONTENT_URLS = {
  section: "/admin/sections",
  lecture: "/admin/lectures",
  quiz: "/admin/quizzes",
  question: "/admin/questions",
} as const;

export type ContentType = keyof typeof CONTENT_URLS;

const contentKey = (courseId: number) => ["content", courseId] as const;

/** Two changes at once could overwrite each other, so only one runs. */
export function useIsContentBusy(courseId: number): boolean {
  return useIsMutating({ mutationKey: contentKey(courseId) }) > 0;
}

/** Existing numbers can have decimals. */
function getNextNumber(entries: { number: number }[]): number {
  return Math.floor(Math.max(0, ...entries.map(({ number }) => number))) + 1;
}

function toLecturePost(lecture: LectureItem, sectionId: number): LecturePost {
  return {
    title: lecture.title,
    number: lecture.number,
    sectionId,
    video: lecture.videoId ?? undefined,
    lectureDetails: lecture.lectureDetails ?? "",
    duration: Math.ceil(lecture.duration ?? 0),
  };
}

function toQuizPost(quiz: QuizItem, sectionId: number): QuizPost {
  return {
    title: quiz.title,
    number: quiz.number,
    description: quiz.description ?? "",
    sectionId,
  };
}

function toSectionPost(section: Section, courseId: number): SectionPost {
  return {
    title: section.title,
    number: section.number,
    objective: section.objective ?? "",
    courseId,
  };
}

interface SectionInput {
  /** Left out for a new section. */
  id?: number;
  title: string;
  objective: string;
}

export function useSaveSectionMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: contentKey(courseId),
    mutationFn: async ({ id, title, objective }: SectionInput) => {
      const { sections } = await fetchCourse(courseId);
      const stored = sections.find((section) => section.id === id);
      const payload: SectionPost = {
        title,
        objective,
        courseId,
        number: stored?.number ?? getNextNumber(sections),
      };
      if (id === undefined) {
        await axiosClient.post(CONTENT_URLS.section, payload);
      } else {
        await axiosClient.put(`${CONTENT_URLS.section}/${id}`, payload);
      }
    },
    onSuccess: () => invalidateCourse(queryClient, courseId),
    onError: (error) => reloadChangedCourse(queryClient, courseId, error),
  });
}

/** Another tab can have moved the item or changed its video meanwhile. */
async function loadStoredItem<T extends CurriculumItem["type"]>(
  courseId: number,
  sectionId: number,
  type: T,
  id: number | undefined
) {
  const { sections } = await fetchCourse(courseId);
  const items =
    sections.find((section) => section.id === sectionId)?.curriculums ?? [];
  const stored = items.find(
    (item): item is Extract<CurriculumItem, { type: T }> =>
      item.type === type && item.id === id
  );
  return { stored, number: stored?.number ?? getNextNumber(items) };
}

interface LessonInput {
  /** Left out for a new lesson. */
  id?: number;
  sectionId: number;
  title: string;
  lectureDetails: string;
  duration: number;
  /** Undefined keeps the stored video, null removes it. */
  newVideo?: UploadedVideo | null;
}

export function useSaveLessonMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: contentKey(courseId),
    mutationFn: async ({ id, newVideo, duration, ...input }: LessonInput) => {
      const { stored, number } = await loadStoredItem(
        courseId,
        input.sectionId,
        "lecture",
        id
      );
      const payload: LecturePost = {
        ...input,
        number,
        ...(newVideo === undefined
          ? {
              video: stored?.videoId ?? undefined,
              duration: Math.ceil(stored?.duration || duration),
            }
          : { video: newVideo?.id, duration }),
      };
      const { data } =
        id === undefined
          ? await axiosClient.post<LectureItem>(CONTENT_URLS.lecture, payload)
          : await axiosClient.put<LectureItem>(
              `${CONTENT_URLS.lecture}/${id}`,
              payload
            );
      return data;
    },
    onSuccess: () => invalidateCourse(queryClient, courseId),
    onError: (error) => reloadChangedCourse(queryClient, courseId, error),
  });
}

interface QuizInput {
  /** Left out for a new quiz. */
  id?: number;
  sectionId: number;
  title: string;
  description: string;
}

export function useSaveQuizMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: contentKey(courseId),
    mutationFn: async ({ id, ...input }: QuizInput) => {
      const { number } = await loadStoredItem(
        courseId,
        input.sectionId,
        "quiz",
        id
      );
      const payload: QuizPost = { ...input, number };
      const { data } =
        id === undefined
          ? await axiosClient.post<QuizItem>(CONTENT_URLS.quiz, payload)
          : await axiosClient.put<QuizItem>(
              `${CONTENT_URLS.quiz}/${id}`,
              payload
            );
      return data;
    },
    onSuccess: () => invalidateCourse(queryClient, courseId),
    onError: (error) => reloadChangedCourse(queryClient, courseId, error),
  });
}

export function useDeleteContentMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: contentKey(courseId),
    mutationFn: ({ type, id }: { type: ContentType; id: number }) =>
      axiosClient.delete(`${CONTENT_URLS[type]}/${id}`),
    onSettled: () => invalidateCourse(queryClient, courseId),
  });
}

/** Some requests of a new order were sent before one failed. */
export class OrderPartlySavedError extends Error {}

export function useSaveOrderMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: contentKey(courseId),
    mutationFn: async (order: ContentOrder) => {
      const stored = await fetchCourse(courseId);
      let isPartlySaved = false;
      const save = async (url: string, payload: { number: number }) => {
        try {
          await axiosClient.put(url, payload);
          isPartlySaved = true;
        } catch (cause) {
          throw isPartlySaved
            ? new OrderPartlySavedError(undefined, { cause })
            : cause;
        }
      };

      const sections = applyOrder(stored.sections, order);
      for (const [sectionIndex, section] of sections.entries()) {
        const number = sectionIndex + 1;
        if (section.number !== number) {
          await save(`${CONTENT_URLS.section}/${section.id}`, {
            ...toSectionPost(section, courseId),
            number,
          });
        }
        for (const [itemIndex, item] of section.curriculums.entries()) {
          const itemNumber = itemIndex + 1;
          if (item.number === itemNumber) continue;
          await save(`${CONTENT_URLS[item.type]}/${item.id}`, {
            ...(item.type === "lecture"
              ? toLecturePost(item, section.id)
              : toQuizPost(item, section.id)),
            number: itemNumber,
          });
        }
      }
    },
    onSettled: () => invalidateCourse(queryClient, courseId),
  });
}

/** The question was saved, but a removed answer is still there. */
export class AnswerNotDeletedError extends Error {
  constructor(
    readonly stored: Question,
    options: ErrorOptions
  ) {
    super(undefined, options);
  }
}

interface QuestionInput {
  /** Left out for a new question. */
  id?: number;
  payload: QuestionPost;
  removedAnswers: Answer[];
}

export function useSaveQuestionMutation(courseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: contentKey(courseId),
    mutationFn: async ({ id, payload, removedAnswers }: QuestionInput) => {
      if (id === undefined) {
        await axiosClient.post(CONTENT_URLS.question, payload);
        return;
      }
      const url = `${CONTENT_URLS.question}/${id}`;
      const { data: sent } = await axiosClient.put<Question>(url, {
        ...payload,
        answers: [
          ...payload.answers,
          // The API keeps answers that are left out, and counts the right ones.
          ...removedAnswers.map((answer) => ({
            ...answer,
            reason: answer.reason ?? "",
            correct: false,
          })),
        ],
      });
      try {
        for (const answer of removedAnswers) {
          await axiosClient.delete(`${url}/answers/${answer.id}`);
        }
      } catch (cause) {
        // Without the new ids, saving again would add the new answers twice.
        // The response of the PUT has them too, if loading fails as well.
        const stored = await axiosClient
          .get<Question>(url)
          .then(({ data }) => data)
          .catch(() => sent);
        throw new AnswerNotDeletedError(stored, { cause });
      }
    },
    onSuccess: () => invalidateCourse(queryClient, courseId),
    onError: (error) =>
      error instanceof AnswerNotDeletedError
        ? invalidateCourse(queryClient, courseId)
        : reloadChangedCourse(queryClient, courseId, error),
  });
}
