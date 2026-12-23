import { z } from "zod";

export const noteSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Note content is required.")
    .max(500, "Notes cannot exceed 500 characters."),
});

export type NoteFormValues = z.infer<typeof noteSchema>;

export const questionLectureSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Question title is required.")
    .max(255, "Question title cannot exceed 255 characters."),
  description: z
    .string()
    .trim()
    .min(1, "Question details are required.")
    .max(255, "Question details cannot exceed 255 characters."),
});

export type QuestionLectureFormValues = z.infer<typeof questionLectureSchema>;

export const answerLectureSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Answer cannot be empty.")
    .max(255, "Answer cannot exceed 255 characters."),
});

export type AnswerLectureFormValues = z.infer<typeof answerLectureSchema>;
