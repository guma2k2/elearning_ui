import type { Answer } from "@/types/course";

/** The API returns answers in no fixed order. Ids follow the order of creation. */
export function sortAnswers(answers: Answer[]): Answer[] {
  return answers.toSorted((a, b) => a.id - b.id);
}
