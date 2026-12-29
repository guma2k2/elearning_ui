import { z } from "zod";
import type { Messages } from "@/i18n/en";
import { LANGUAGES } from "@/i18n/language";
import type { PasswordPolicy } from "@/types/passwordPolicy";
import { CODE_LENGTH } from "@/utils/constants";
import { toDateTimeLocal } from "@/utils/format";
import { createNewPasswordSchema } from "@/utils/passwordPolicy";

export const MAX_REVIEW_LENGTH = 2000;

/** Without texts, because the button stays off until the review is complete. */
export const reviewSchema = z.object({
  ratingStar: z.number().int().min(1).max(5),
  content: z.string().trim().min(1).max(MAX_REVIEW_LENGTH),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;

/** Today in the browser's time zone, as "yyyy-MM-dd". */
export function getToday(): string {
  return toDateTimeLocal(new Date().toISOString()).slice(0, 10);
}

export function createProfileSchema(
  { auth, settings }: Messages,
  hasDateOfBirth: boolean
) {
  return z.object({
    firstName: z
      .string()
      .trim()
      .min(1, auth.firstNameRequired)
      .max(20, auth.nameTooLong),
    lastName: z
      .string()
      .trim()
      .min(1, auth.lastNameRequired)
      .max(20, auth.nameTooLong),
    gender: z.enum(["", "MALE", "FEMALE"]),
    // The API keeps the saved date when it gets none.
    dateOfBirth: z
      .string()
      .min(hasDateOfBirth ? 1 : 0, settings.dateOfBirthRequired)
      .refine((date) => date <= getToday(), settings.dateOfBirthInFuture),
  });
}

export type ProfileFormValues = z.infer<ReturnType<typeof createProfileSchema>>;

export const placeSchema = z.object({
  language: z.enum(LANGUAGES),
  timezone: z.string(),
});

export type PlaceFormValues = z.infer<typeof placeSchema>;

export function createNewEmailFormSchema(
  { auth, settings }: Messages,
  currentEmail: string
) {
  return z.object({
    newEmail: z
      .email(auth.emailInvalid)
      .max(50, auth.emailTooLong)
      .refine(
        (email) => email.toLowerCase() !== currentEmail.toLowerCase(),
        settings.sameEmail
      ),
  });
}

export type NewEmailFormValues = z.infer<
  ReturnType<typeof createNewEmailFormSchema>
>;

/** Without texts, because the button stays off until both codes are complete. */
export const emailCodesSchema = z.object({
  currentEmailCode: z.string().length(CODE_LENGTH),
  newEmailCode: z.string().length(CODE_LENGTH),
});

export type EmailCodesFormValues = z.infer<typeof emailCodesSchema>;

export function createChangePasswordSchema(
  { password }: Messages,
  policy: PasswordPolicy | undefined
) {
  return z.object({
    currentPassword: z.string().min(1, password.required),
    newPassword: createNewPasswordSchema(policy, password),
  });
}

export type ChangePasswordFormValues = z.infer<
  ReturnType<typeof createChangePasswordSchema>
>;
