import { z } from "zod";
import type { Messages } from "@/i18n/en";
import { COURSE_LEVEL_VALUES } from "@/utils/constants";

export const MAX_COURSE_TITLE_LENGTH = 60;

export const createCourseTitleSchema = ({ teach }: Messages) =>
  z.string().trim().min(1, teach.titleRequired).max(MAX_COURSE_TITLE_LENGTH);

export const createCourseFactsSchema = ({ teach }: Messages) =>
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

export const hasPrice = ({ priceKind, price }: PriceFormValues) =>
  priceKind === "free" || Number(price) > 0;

export function createNewCourseSchema(messages: Messages) {
  return createCourseFactsSchema(messages)
    .extend({ title: createCourseTitleSchema(messages) })
    .refine(hasPrice, { message: messages.teach.priceRequired, path: ["price"] });
}

export type NewCourseFormValues = z.infer<
  ReturnType<typeof createNewCourseSchema>
>;
