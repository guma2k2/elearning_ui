import { z } from "zod";
import type { Messages } from "@/i18n/en";

export const PASSWORD_LENGTH = { min: 8, max: 72 } as const;
export const LOCK_TRIES = { min: 5, max: 20 } as const;
export const LOCK_MINUTES = { min: 1, max: 1440 } as const;
export const SHARE_PERCENT = { min: 0, max: 100 } as const;
export const TOTAL_STORAGE_GB = { min: 1, max: 10_240 } as const;
export const VIDEO_SIZE_MB = { min: 1, max: 5120 } as const;

function wholeNumber(
  { min, max }: { min: number; max: number },
  { admin }: Messages
) {
  const message = admin.settings.wholeNumber(min, max);
  // Without abort, two fields would be compared with a wrong number in one.
  return z
    .string()
    .trim()
    .regex(/^\d+$/, { message, abort: true })
    .transform(Number)
    .refine((value) => value >= min && value <= max, {
      message,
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

export function createStorageSchema(messages: Messages) {
  return z
    .object({
      maxTotalGb: wholeNumber(TOTAL_STORAGE_GB, messages),
      maxVideoMb: wholeNumber(VIDEO_SIZE_MB, messages),
    })
    .refine(({ maxTotalGb, maxVideoMb }) => maxVideoMb <= maxTotalGb * 1024, {
      path: ["maxVideoMb"],
      message: messages.admin.settings.storage.videoAboveTotal,
    });
}

export type StorageFormValues = z.input<ReturnType<typeof createStorageSchema>>;

export type SignInLockFormValues = z.input<
  ReturnType<typeof createSignInLockSchema>
>;
