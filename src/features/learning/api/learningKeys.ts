import { MY_LEARNING_QUERY_KEY } from "@/utils/constants";

export const learningKeys = {
  all: ["learning"] as const,
  courseBySlug: (slug: string) => [...learningKeys.all, "course", slug] as const,
  videoLink: (lectureId: number) =>
    [...learningKeys.all, "video", lectureId] as const,
  notes: (scope: "course" | "section", targetId: number) =>
    [...learningKeys.all, "notes", scope, targetId] as const,
  questions: (
    scope: "lecture" | "section" | "course",
    targetId: number
  ) => [...learningKeys.all, "questions", scope, targetId] as const,
  myLearning: () => MY_LEARNING_QUERY_KEY,
};
