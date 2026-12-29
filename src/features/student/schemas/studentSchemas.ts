import { z } from "zod";
import { CODE_LENGTH } from "@/utils/constants";

export const MAX_REVIEW_LENGTH = 2000;

/** Without texts, because the button stays off until the review is complete. */
export const reviewSchema = z.object({
  ratingStar: z.number().int().min(1).max(5),
  content: z.string().trim().min(1).max(MAX_REVIEW_LENGTH),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;

/** Without texts, because the button stays off until both codes are complete. */
export const emailCodesSchema = z.object({
  currentEmailCode: z.string().length(CODE_LENGTH),
  newEmailCode: z.string().length(CODE_LENGTH),
});

export type EmailCodesFormValues = z.infer<typeof emailCodesSchema>;
