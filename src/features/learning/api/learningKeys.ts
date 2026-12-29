import {
  LEARNING_QUESTIONS_QUERY_KEY,
  MY_LEARNING_QUERY_KEY,
} from "@/utils/constants";

export const learningKeys = {
  all: ["learning"] as const,
  courseBySlug: (slug: string) => [...learningKeys.all, "course", slug] as const,
  notes: (scope: "course" | "section", targetId: number) =>
    [...learningKeys.all, "notes", scope, targetId] as const,
  allQuestions: () => LEARNING_QUESTIONS_QUERY_KEY,
  questions: (
    scope: "lecture" | "section" | "course",
    targetId: number
  ) => [...learningKeys.allQuestions(), scope, targetId] as const,
  myLearning: () => MY_LEARNING_QUERY_KEY,
};
