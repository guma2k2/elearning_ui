import { z } from "zod";
import type { Messages } from "@/i18n/en";

/** For sections, their goals and quizzes. */
export const MAX_CONTENT_TITLE_LENGTH = 255;
export const MAX_LESSON_TITLE_LENGTH = 80;
export const MAX_LESSON_TEXT_LENGTH = 20_000;
export const MAX_QUIZ_DESCRIPTION_LENGTH = 2_000;
/** For questions, answers and explanations. */
export const MAX_QUESTION_TEXT_LENGTH = 2_000;
export const MIN_ANSWERS = 2;

export function createSectionSchema({ editor }: Messages) {
  return z.object({
    sectionTitle: z
      .string()
      .trim()
      .min(1, editor.sectionTitleRequired)
      .max(MAX_CONTENT_TITLE_LENGTH),
    objective: z.string().trim().max(MAX_CONTENT_TITLE_LENGTH),
  });
}

export type SectionFormValues = z.infer<ReturnType<typeof createSectionSchema>>;

export function createLessonSchema({ editor }: Messages, hasVideo: boolean) {
  return z.object({
    itemTitle: z
      .string()
      .trim()
      .min(1, editor.itemTitleRequired)
      .max(MAX_LESSON_TITLE_LENGTH),
    lectureDetails: z.string().trim().max(MAX_LESSON_TEXT_LENGTH),
    duration: z
      .number()
      .int(editor.videoLengthRequired)
      .min(hasVideo ? 1 : 0, editor.videoLengthRequired),
  });
}

export type LessonFormValues = z.infer<ReturnType<typeof createLessonSchema>>;

export function createQuizSchema({ editor }: Messages) {
  return z.object({
    itemTitle: z
      .string()
      .trim()
      .min(1, editor.itemTitleRequired)
      .max(MAX_CONTENT_TITLE_LENGTH),
    quizDescription: z.string().trim().max(MAX_QUIZ_DESCRIPTION_LENGTH),
  });
}

export type QuizFormValues = z.infer<ReturnType<typeof createQuizSchema>>;

export function createQuestionSchema({ editor }: Messages) {
  return z
    .object({
      title: z
        .string()
        .trim()
        .min(1, editor.questionRequired)
        .max(MAX_QUESTION_TEXT_LENGTH),
      type: z.enum(["SINGLE_CHOICE", "MULTIPLE_CHOICE"]),
      answers: z.array(
        z.object({
          id: z.number().optional(),
          answerText: z.string().trim().max(MAX_QUESTION_TEXT_LENGTH),
          reason: z.string().trim().max(MAX_QUESTION_TEXT_LENGTH),
          correct: z.boolean(),
        })
      ),
    })
    .superRefine(({ type, answers }, ctx) => {
      const rightCount = answers.filter(({ correct }) => correct).length;
      const report = (message: string) =>
        ctx.addIssue({ code: "custom", message, path: ["answers"] });

      if (
        answers.length < MIN_ANSWERS ||
        answers.some(({ answerText }) => answerText === "")
      ) {
        report(editor.answersRequired);
      } else if (type === "SINGLE_CHOICE" && rightCount !== 1) {
        report(editor.markOne);
      } else if (type === "MULTIPLE_CHOICE" && rightCount < 2) {
        report(editor.markSeveral);
      }
    });
}

export type QuestionFormValues = z.infer<
  ReturnType<typeof createQuestionSchema>
>;
