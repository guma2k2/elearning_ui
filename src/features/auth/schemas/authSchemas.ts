import { z } from "zod";
import type { Messages } from "@/i18n/en";
import type { PasswordPolicy } from "@/types/passwordPolicy";
import { CODE_LENGTH } from "@/utils/constants";
import { createNewPasswordSchema } from "@/utils/passwordPolicy";

export function createLoginSchema({ auth, password }: Messages) {
  return z.object({
    email: z.email(auth.emailInvalid),
    password: z.string().min(1, password.required),
  });
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;

export function createRegisterSchema(
  { auth, password }: Messages,
  policy: PasswordPolicy | undefined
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
    email: z.email(auth.emailInvalid).max(50, auth.emailTooLong),
    password: createNewPasswordSchema(policy, password),
  });
}

export type RegisterFormValues = z.infer<
  ReturnType<typeof createRegisterSchema>
>;

export function createForgotPasswordSchema({ auth }: Messages) {
  return z.object({ email: z.email(auth.emailInvalid) });
}

export type ForgotPasswordFormValues = z.infer<
  ReturnType<typeof createForgotPasswordSchema>
>;

/** Without a text, because the button stays off until the code is complete. */
export const codeSchema = z.object({
  code: z.string().length(CODE_LENGTH),
});

export type CodeFormValues = z.infer<typeof codeSchema>;

export function createResetPasswordSchema(
  { auth, password }: Messages,
  policy: PasswordPolicy | undefined
) {
  return z
    .object({
      password: createNewPasswordSchema(policy, password),
      passwordAgain: z.string().min(1, auth.passwordAgainRequired),
    })
    .refine((data) => data.password === data.passwordAgain, {
      message: auth.passwordsDiffer,
      path: ["passwordAgain"],
    });
}

export type ResetPasswordFormValues = z.infer<
  ReturnType<typeof createResetPasswordSchema>
>;
