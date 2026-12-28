import { z } from "zod";

export function createNewEmailSchema(currentEmail: string) {
  return z
    .email("Please enter a valid email address.")
    .max(50, "Email cannot exceed 50 characters.")
    .refine((email) => email.toLowerCase() !== currentEmail.toLowerCase(), {
      message: "This is already your email.",
    });
}
