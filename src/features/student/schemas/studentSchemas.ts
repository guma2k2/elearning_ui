import { z } from "zod";

export const reviewSchema = z.object({
  ratingStar: z.number().int().min(1, "Please select a rating.").max(5),
  content: z
    .string()
    .trim()
    .max(255, "Your review cannot exceed 255 characters."),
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
  email: z
    .email("Please enter a valid email address.")
    .max(50, "Email cannot exceed 50 characters."),
  gender: z.enum(["", "MALE", "FEMALE"]),
  dateOfBirth: z.string(),
  password: z
    .string()
    .refine(
      (value) => value === "" || value.length >= 6,
      "Password must be at least 6 characters."
    ),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
