import { z } from "zod";

export const MAX_NOTE_LENGTH = 500;
export const MAX_QUESTION_TITLE_LENGTH = 255;
/** For the details of a question and for an answer. */
export const MAX_QUESTION_TEXT_LENGTH = 5000;

// Without texts, because the button stays off until the form is valid.
export const questionLectureSchema = z.object({
  title: z.string().trim().min(1).max(MAX_QUESTION_TITLE_LENGTH),
  description: z.string().trim().max(MAX_QUESTION_TEXT_LENGTH),
});

export type QuestionLectureFormValues = z.infer<typeof questionLectureSchema>;
