"use client";

import { useSearchParams } from "next/navigation";
import { useQuery, type QueryKey } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import type { CurriculumItem } from "@/types/course";
import type { QuestionLecture } from "@/types/learning";

const QUESTION_PARAM = "question";

/** At most 15 digits, so the number is exact. */
const ID_PATTERN = /^[1-9]\d{0,14}$/;

/** Without access, a question is as good as gone. */
const GONE_CODES: readonly (string | undefined)[] = [
  API_ERROR_CODES.QUESTION_LECTURE_NOT_FOUND,
  API_ERROR_CODES.COURSE_NOT_ENROLLED,
  API_ERROR_CODES.UNAUTHORIZED,
];

interface SectionWithItems {
  curriculums: Pick<CurriculumItem, "id" | "type">[];
}

export type LinkedQuestion = { id: string } & (
  | { status: "loading" | "gone" }
  | { status: "failed"; retry: () => void }
  | { status: "found"; question: QuestionLecture }
);

/**
 * The question in the address, such as `?question=8`. It may not be on the first page
 * of the list. With the key of the lists, it is loaded again together with them.
 */
export function useLinkedQuestion(
  listsKey: QueryKey,
  sections: SectionWithItems[] | undefined
): LinkedQuestion | null {
  const id = useSearchParams().get(QUESTION_PARAM);
  const isValid = id !== null && ID_PATTERN.test(id);
  const query = useQuery({
    queryKey: [...listsKey, "one", id],
    queryFn: async () => {
      const response = await axiosClient.get<QuestionLecture>(
        `/question-lecture/${id}`
      );
      return response.data;
    },
    enabled: isValid,
  });

  if (id === null) return null;
  if (!isValid || GONE_CODES.includes(getApiErrorCode(query.error))) {
    return { id, status: "gone" };
  }
  if (query.isLoadingError) {
    return { id, status: "failed", retry: () => void query.refetch() };
  }
  if (!query.data || !sections) return { id, status: "loading" };

  const lectureId = query.data.lecture.id;
  const isInCourse = sections.some(({ curriculums }) =>
    curriculums.some((item) => item.type === "lecture" && item.id === lectureId)
  );
  return isInCourse
    ? { id, status: "found", question: query.data }
    : { id, status: "gone" };
}
