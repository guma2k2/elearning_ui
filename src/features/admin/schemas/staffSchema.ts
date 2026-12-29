import { z } from "zod";
import type { Messages } from "@/i18n/en";
import type { PasswordPolicy } from "@/types/passwordPolicy";
import { ROLES } from "@/utils/constants";
import { createNewPasswordSchema } from "@/utils/passwordPolicy";
import { createProfileSchema, getToday } from "@/utils/settingsSchemas";

export function createStaffSchema(
  messages: Messages,
  policy: PasswordPolicy | undefined,
  isNew: boolean
) {
  const { admin, auth, password } = messages;
  return createProfileSchema(messages, true).extend({
    email: z.email(auth.emailInvalid).max(50, auth.emailTooLong),
    role: z.enum([ROLES.INSTRUCTOR, ROLES.ADMIN]),
    gender: z.enum(["MALE", "FEMALE"], admin.staff.genderRequired),
    dateOfBirth: z
      .string()
      .refine(
        (date) => date >= "1900-01-01" && date <= getToday(),
        admin.staff.dateOfBirthInvalid
      ),
    // An empty one keeps the password of an existing account.
    password: createNewPasswordSchema(policy, password, isNew),
  });
}

export type StaffFormValues = z.infer<ReturnType<typeof createStaffSchema>>;
