import { z } from "zod";

export const reviewSchema = z.object({
  ratingStar: z.number().min(0.5, "Please select a rating.").max(5),
  content: z.string().trim().min(1, "Please write your review."),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;

export const profileSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  email: z.email("Please enter a valid email address."),
  gender: z.enum(["MALE", "FEMALE"]),
  day: z.string().min(1, "Day is required."),
  month: z.string().min(1, "Month is required."),
  year: z
    .number()
    .int("Year must be a whole number.")
    .min(1900, "Enter a valid year.")
    .max(2100, "Enter a valid year."),
  password: z
    .string()
    .refine(
      (value) => value === "" || value.length >= 6,
      "Password must be at least 6 characters."
    ),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
