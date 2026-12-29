import { z } from "zod";
import type { Messages } from "@/i18n/en";

/** For sections, their goals and quizzes. */
export const MAX_CONTENT_TITLE_LENGTH = 255;
export const MAX_LESSON_TITLE_LENGTH = 80;
export const MAX_LESSON_TEXT_LENGTH = 20_000;
export const MAX_QUIZ_DESCRIPTION_LENGTH = 2_000;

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

const REQUIRED_ANSWERS = 2;

const answerTextSchema = z
  .string()
  .trim()
  .max(2_000, "An answer cannot exceed 2,000 characters.");

export const questionSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Question text is required.")
      .max(2_000, "A question cannot exceed 2,000 characters."),
    type: z.enum(["SINGLE_CHOICE", "MULTIPLE_CHOICE"]),
    answers: z.array(
      z.object({ answerText: answerTextSchema, correct: z.boolean() })
    ),
  })
  .superRefine(({ type, answers }, ctx) => {
    answers.forEach(({ answerText, correct }, index) => {
      if (answerText === "" && (correct || index < REQUIRED_ANSWERS)) {
        ctx.addIssue({
          code: "custom",
          message: "Write this answer.",
          path: ["answers", index, "answerText"],
        });
      }
    });
    const correctCount = answers.filter(({ correct }) => correct).length;
    if (type === "SINGLE_CHOICE" && correctCount !== 1) {
      ctx.addIssue({
        code: "custom",
        message: "Mark exactly 1 correct answer.",
        path: ["type"],
      });
    }
    if (type === "MULTIPLE_CHOICE" && correctCount < 2) {
      ctx.addIssue({
        code: "custom",
        message: "Mark at least 2 correct answers.",
        path: ["type"],
      });
    }
  });

export type QuestionFormValues = z.infer<typeof questionSchema>;
