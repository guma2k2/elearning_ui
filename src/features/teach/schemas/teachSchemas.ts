import { z } from "zod";
import type { Messages } from "@/i18n/en";
import {
  createCourseFactsSchema,
  createCourseTitleSchema,
  hasPrice,
} from "@/utils/courseSchemas";
import { createNewEmailFormSchema } from "@/utils/settingsSchemas";

/** Of the headline and of a learning goal. */
export const MAX_LINE_LENGTH = 255;

export function createCoursePageSchema(messages: Messages) {
  return createCourseFactsSchema(messages)
    .extend({
      // The names are element ids too, and the forms of the content part use "title" and "description".
      courseTitle: createCourseTitleSchema(messages),
      headline: z.string().trim().max(MAX_LINE_LENGTH),
      courseDescription: z.string().trim(),
    })
    .refine(hasPrice, { message: messages.teach.priceRequired, path: ["price"] });
}

export type CoursePageFormValues = z.infer<
  ReturnType<typeof createCoursePageSchema>
>;

const linesSchema = z
  .array(z.string().trim().max(MAX_LINE_LENGTH))
  .transform((lines) => lines.filter(Boolean));

export const goalsSchema = z.object({
  objectives: linesSchema,
  requirements: linesSchema,
  targetAudiences: linesSchema,
});

export type GoalsFormValues = z.infer<typeof goalsSchema>;

export function createEmailChangeSchema(
  messages: Messages,
  currentEmail: string
) {
  return createNewEmailFormSchema(messages, currentEmail).extend({
    // The password form on the same page already uses the element id "currentPassword".
    password: z.string().min(1, messages.password.required),
  });
}

export type EmailChangeFormValues = z.infer<
  ReturnType<typeof createEmailChangeSchema>
>;
