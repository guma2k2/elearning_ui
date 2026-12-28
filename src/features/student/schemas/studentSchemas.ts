import { z } from "zod";
import { createNewEmailSchema } from "@/utils/newEmail";

export const reviewSchema = z.object({
  ratingStar: z.number().int().min(1, "Please select a rating.").max(5),
  content: z
    .string()
    .trim()
    .min(1, "Please write a review.")
    .max(2000, "Your review cannot exceed 2,000 characters."),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;

export const profileSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, "First name is required.")
    .max(20, "First name cannot exceed 20 characters."),
  lastName: z
    .string()
    .trim()
    .min(1, "Last name is required.")
    .max(20, "Last name cannot exceed 20 characters."),
  gender: z.enum(["", "MALE", "FEMALE"]),
  dateOfBirth: z.string(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export function createEmailChangeRequestSchema(currentEmail: string) {
  return z.object({ newEmail: createNewEmailSchema(currentEmail) });
}

export type EmailChangeRequestFormValues = z.infer<
  ReturnType<typeof createEmailChangeRequestSchema>
>;

const emailCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Enter the 6-digit code.");

export const emailCodesSchema = z.object({
  currentEmailCode: emailCodeSchema,
  newEmailCode: emailCodeSchema,
});

export type EmailCodesFormValues = z.infer<typeof emailCodesSchema>;
