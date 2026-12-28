import { z } from "zod";
import type { PasswordPolicy } from "@/types/passwordPolicy";
import { createPasswordSchema } from "@/utils/passwordPolicy";

export const loginSchema = z.object({
  email: z.email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

const registerDetailsSchema = z.object({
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
  email: z
    .email("Please enter a valid email address.")
    .max(50, "Email cannot exceed 50 characters."),
});

export function createRegisterSchema(policy: PasswordPolicy | undefined) {
  return registerDetailsSchema.extend({
    password: createPasswordSchema(policy),
  });
}

export type RegisterFormValues = z.infer<
  ReturnType<typeof createRegisterSchema>
>;

export const forgotPasswordSchema = z.object({
  email: z.email("Please enter a valid email address."),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const verifyEmailSchema = z.object({
  verificationCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit verification code."),
});

export type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>;

export function createUpdatePasswordSchema(policy: PasswordPolicy | undefined) {
  return z
    .object({
      password: createPasswordSchema(policy),
      confirmPassword: z.string().min(1, "Please confirm your password."),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords do not match.",
      path: ["confirmPassword"],
    });
}

export type UpdatePasswordFormValues = z.infer<
  ReturnType<typeof createUpdatePasswordSchema>
>;
