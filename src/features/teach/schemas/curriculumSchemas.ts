import { z } from "zod";

export const sectionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Section title is required.")
    .max(255, "Section title cannot exceed 255 characters."),
  objective: z
    .string()
    .trim()
    .max(255, "Objective cannot exceed 255 characters."),
  number: z.number().positive(),
});

export type SectionFormValues = z.infer<typeof sectionSchema>;

export function createLectureSchema(hasVideo: boolean) {
  return z.object({
    title: z
      .string()
      .trim()
      .min(1, "Lecture title is required.")
      .max(80, "Lecture title cannot exceed 80 characters."),
    lectureDetails: z
      .string()
      .trim()
      .max(20_000, "Details cannot exceed 20,000 characters."),
    number: z.number().positive(),
    duration: z
      .number()
      .int("Duration must be a whole number.")
      .min(
        hasVideo ? 1 : 0,
        hasVideo
          ? "Enter the length of the video in seconds."
          : "Duration cannot be negative."
      ),
  });
}

export type LectureFormValues = z.infer<ReturnType<typeof createLectureSchema>>;

export const quizSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Quiz title is required.")
    .max(255, "Quiz title cannot exceed 255 characters."),
  description: z
    .string()
    .trim()
    .max(2_000, "Description cannot exceed 2,000 characters."),
  number: z.number().positive(),
});

export type QuizFormValues = z.infer<typeof quizSchema>;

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
