import { z } from "zod";
import type { Messages } from "@/i18n/en";
import { COURSE_LEVEL_VALUES } from "@/utils/constants";
import { createNewEmailFormSchema } from "@/utils/settingsSchemas";

export const MAX_COURSE_TITLE_LENGTH = 60;

export const courseSearchSchema = z.object({ keyword: z.string().trim() });

export type CourseSearchFormValues = z.infer<typeof courseSearchSchema>;

export function createNewCourseSchema({ teach }: Messages) {
  return z
    .object({
      title: z
        .string()
        .trim()
        .min(1, teach.titleRequired)
        .max(MAX_COURSE_TITLE_LENGTH),
      categoryId: z.string().min(1, teach.categoryRequired),
      level: z.enum(COURSE_LEVEL_VALUES),
      priceKind: z.enum(["paid", "free"]),
      /** Only digits. */
      price: z.string(),
    })
    .refine(({ priceKind, price }) => priceKind === "free" || Number(price) > 0, {
      message: teach.priceRequired,
      path: ["price"],
    });
}

export type NewCourseFormValues = z.infer<
  ReturnType<typeof createNewCourseSchema>
>;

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
