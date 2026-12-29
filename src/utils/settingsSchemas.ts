import { z } from "zod";
import type { Messages } from "@/i18n/en";
import { LANGUAGES } from "@/i18n/language";
import type { PasswordPolicy } from "@/types/passwordPolicy";
import { CODE_LENGTH } from "@/utils/constants";
import { toDateTimeLocal } from "@/utils/format";
import { createNewPasswordSchema } from "@/utils/passwordPolicy";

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

/** Staff confirm a new email with their password instead of codes. */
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

// These names differ from the other forms, because a name is also the element id on the page.
export function createTwoStepPasswordSchema({ password }: Messages) {
  return z.object({ setupPassword: z.string().min(1, password.required) });
}

export type TwoStepPasswordFormValues = z.infer<
  ReturnType<typeof createTwoStepPasswordSchema>
>;

/** Without a text, because the button stays off until the code is complete. */
export const twoStepCodeSchema = z.object({
  setupCode: z.string().length(CODE_LENGTH),
});

export type TwoStepCodeFormValues = z.infer<typeof twoStepCodeSchema>;

export function createTurnOffTwoStepSchema({ password }: Messages) {
  return z.object({
    turnOffPassword: z.string().min(1, password.required),
    turnOffCode: z.string().length(CODE_LENGTH),
  });
}

export type TurnOffTwoStepFormValues = z.infer<
  ReturnType<typeof createTurnOffTwoStepSchema>
>;
