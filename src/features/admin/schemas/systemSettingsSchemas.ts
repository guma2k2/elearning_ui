import { z } from "zod";
import type { Messages } from "@/i18n/en";

export const PASSWORD_LENGTH = { min: 8, max: 72 } as const;
export const LOCK_TRIES = { min: 5, max: 20 } as const;
export const LOCK_MINUTES = { min: 1, max: 1440 } as const;
export const SHARE_PERCENT = { min: 0, max: 100 } as const;

function wholeNumber(
  { min, max }: { min: number; max: number },
  { admin }: Messages
) {
  const message = admin.settings.wholeNumber(min, max);
  return z
    .string()
    .trim()
    .regex(/^\d+$/, message)
    .transform(Number)
    .refine((value) => value >= min && value <= max, {
      message,
      // Without this, two fields would be compared with a wrong number in one.
      abort: true,
    });
}

export function createPasswordPolicySchema(messages: Messages) {
  return z
    .object({
      enabled: z.boolean(),
      minLength: wholeNumber(PASSWORD_LENGTH, messages),
      maxLength: wholeNumber(PASSWORD_LENGTH, messages),
      requireUppercase: z.boolean(),
      requireLowercase: z.boolean(),
      requireNumber: z.boolean(),
      requireSpecial: z.boolean(),
    })
    .refine(({ minLength, maxLength }) => maxLength >= minLength, {
      path: ["maxLength"],
      message: messages.admin.settings.policy.maxBelowMin,
    });
}

export type PasswordPolicyFormValues = z.input<
  ReturnType<typeof createPasswordPolicySchema>
>;

export function createSignInLockSchema(messages: Messages) {
  return z
    .object({
      enabled: z.boolean(),
      threshold: wholeNumber(LOCK_TRIES, messages),
      lockoutMinutes: wholeNumber(LOCK_MINUTES, messages),
      resetAfterMinutes: wholeNumber(LOCK_MINUTES, messages),
    })
    .refine(
      ({ lockoutMinutes, resetAfterMinutes }) =>
        resetAfterMinutes <= lockoutMinutes,
      {
        path: ["resetAfterMinutes"],
        message: messages.admin.settings.lock.resetTooLong,
      }
    );
}

export function createRevenueShareSchema(messages: Messages) {
  return z.object({ instructorPercent: wholeNumber(SHARE_PERCENT, messages) });
}

export type SignInLockFormValues = z.input<
  ReturnType<typeof createSignInLockSchema>
>;
