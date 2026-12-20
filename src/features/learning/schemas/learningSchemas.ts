import { z } from "zod";

export const noteSchema = z.object({
  content: z.string().trim().min(1, "Note content is required."),
});

export type NoteFormValues = z.infer<typeof noteSchema>;

export const questionLectureSchema = z.object({
  title: z.string().trim().min(1, "Question title is required."),
  description: z.string().trim().min(1, "Question details are required."),
});

export type QuestionLectureFormValues = z.infer<typeof questionLectureSchema>;

export const answerLectureSchema = z.object({
  content: z.string().trim().min(1, "Answer cannot be empty."),
});

export type AnswerLectureFormValues = z.infer<typeof answerLectureSchema>;
