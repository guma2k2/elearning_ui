import { z } from "zod";
import type { PasswordPolicy } from "@/types/passwordPolicy";
import {
  createOptionalPasswordSchema,
  createPasswordSchema,
} from "@/utils/passwordPolicy";

export const keywordFilterSchema = z.object({
  keyword: z.string(),
});

export type KeywordFilterValues = z.infer<typeof keywordFilterSchema>;

const firstNameSchema = z
  .string()
  .trim()
  .min(1, "First name is required.")
  .max(20, "First name cannot exceed 20 characters.");
const lastNameSchema = z
  .string()
  .trim()
  .min(1, "Last name is required.")
  .max(20, "Last name cannot exceed 20 characters.");
const emailSchema = z
  .email("Please enter a valid email address.")
  .max(50, "Email cannot exceed 50 characters.");

const adminUserDetailsSchema = z.object({
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  email: emailSchema,
  dateOfBirth: z.string().min(1, "Date of birth is required."),
  gender: z.enum(["MALE", "FEMALE"]),
  role: z.string().min(1, "Role is required."),
  active: z.boolean(),
});

export function createAdminUserSchema(
  policy: PasswordPolicy | undefined,
  isNewUser: boolean
) {
  return adminUserDetailsSchema.extend({
    password: isNewUser
      ? createPasswordSchema(policy)
      : createOptionalPasswordSchema(policy),
  });
}

export type AdminUserFormValues = z.infer<
  ReturnType<typeof createAdminUserSchema>
>;

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Category name is required.")
    .max(40, "Category name cannot exceed 40 characters."),
  description: z
    .string()
    .trim()
    .max(255, "Description cannot exceed 255 characters."),
  parentId: z.string(),
  isPublish: z.boolean(),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
