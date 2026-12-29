import { z } from "zod";
import type { Messages } from "@/i18n/en";
import { COURSE_LEVEL_VALUES } from "@/utils/constants";
import { createNewEmailFormSchema } from "@/utils/settingsSchemas";

export const MAX_COURSE_TITLE_LENGTH = 60;
/** Of the headline and of a learning goal. */
export const MAX_LINE_LENGTH = 255;

export const courseSearchSchema = z.object({ keyword: z.string().trim() });

export type CourseSearchFormValues = z.infer<typeof courseSearchSchema>;

const createTitleSchema = ({ teach }: Messages) =>
  z.string().trim().min(1, teach.titleRequired).max(MAX_COURSE_TITLE_LENGTH);

const createCourseFactsSchema = ({ teach }: Messages) =>
  z.object({
    categoryId: z.string().min(1, teach.categoryRequired),
    level: z.enum(COURSE_LEVEL_VALUES),
    priceKind: z.enum(["paid", "free"]),
    /** Only digits. */
    price: z.string(),
  });

export type PriceFormValues = Pick<
  z.infer<ReturnType<typeof createCourseFactsSchema>>,
  "priceKind" | "price"
>;

const hasPrice = ({ priceKind, price }: PriceFormValues) =>
  priceKind === "free" || Number(price) > 0;

export function createNewCourseSchema(messages: Messages) {
  return createCourseFactsSchema(messages)
    .extend({ title: createTitleSchema(messages) })
    .refine(hasPrice, { message: messages.teach.priceRequired, path: ["price"] });
}

export type NewCourseFormValues = z.infer<
  ReturnType<typeof createNewCourseSchema>
>;

export function createCoursePageSchema(messages: Messages) {
  return createCourseFactsSchema(messages)
    .extend({
      // The names are element ids too, and the forms of the content part use "title" and "description".
      courseTitle: createTitleSchema(messages),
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
