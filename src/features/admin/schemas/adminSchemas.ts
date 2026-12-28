import { z } from "zod";
import type { PasswordPolicy } from "@/types/passwordPolicy";
import { createNewEmailSchema } from "@/utils/newEmail";
import {
  createOptionalPasswordSchema,
  createPasswordSchema,
} from "@/utils/passwordPolicy";

export const keywordFilterSchema = z.object({
  keyword: z.string(),
});

export type KeywordFilterValues = z.infer<typeof keywordFilterSchema>;

export const statusSearchFilterSchema = z.object({
  keyword: z.string(),
  status: z.string(),
});

export type StatusSearchFilterValues = z.infer<typeof statusSearchFilterSchema>;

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

export const adminProfileSchema = z.object({
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  dateOfBirth: z.string().min(1, "Date of birth is required."),
  gender: z.enum(["MALE", "FEMALE"]),
});

export type AdminProfileFormValues = z.infer<typeof adminProfileSchema>;

export function createOwnEmailSchema(currentEmail: string) {
  return z.object({
    // The password form on the same page already uses the element id "currentPassword".
    password: z.string().min(1, "Current password is required."),
    newEmail: createNewEmailSchema(currentEmail),
  });
}

export type OwnEmailFormValues = z.infer<
  ReturnType<typeof createOwnEmailSchema>
>;

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Category name is required.")
    .max(40, "Category name cannot exceed 40 characters."),
  description: z.string().trim(),
  parentId: z.string(),
  isPublish: z.boolean(),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;

export const topicSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Topic name is required.")
    .max(40, "Topic name cannot exceed 40 characters."),
  description: z.string().trim(),
  isPublish: z.boolean(),
  categoriesText: z.string().trim(),
});

export type TopicFormValues = z.infer<typeof topicSchema>;

function hasValidPrice({ free, price }: { free: boolean; price: number }) {
  return free || price > 0;
}

const PRICE_ISSUE = {
  message: "Paid courses need a price above 0.",
  path: ["price"],
};

export const courseCreateSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Course title is required.")
      .max(60, "Course title cannot exceed 60 characters."),
    categoryId: z.string().min(1, "Category is required."),
    topicId: z.string().min(1, "Topic is required."),
    level: z.string(),
    price: z.number().int("Price must be a whole number."),
    free: z.boolean(),
  })
  .refine(hasValidPrice, PRICE_ISSUE);

export type CourseCreateFormValues = z.infer<typeof courseCreateSchema>;

export const courseLandingSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Course title is required.")
      .max(60, "Course title cannot exceed 60 characters."),
    headline: z.string().trim(),
    description: z.string().trim(),
    level: z.string(),
    categoryId: z.string().min(1, "Category is required."),
    topicId: z.string().min(1, "Topic is required."),
    price: z.number().int("Price must be a whole number."),
    free: z.boolean(),
  })
  .refine(hasValidPrice, PRICE_ISSUE);

export type CourseLandingFormValues = z.infer<typeof courseLandingSchema>;

export const sectionSchema = z.object({
  title: z.string().trim().min(1, "Section title is required."),
  objective: z.string().trim(),
  number: z.number().positive(),
});

export type SectionFormValues = z.infer<typeof sectionSchema>;

export const lectureSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Lecture title is required.")
    .max(80, "Lecture title cannot exceed 80 characters."),
  lectureDetails: z
    .string()
    .trim()
    .max(255, "Details cannot exceed 255 characters."),
  number: z.number().positive(),
  duration: z.number().int().min(0),
});

export type LectureFormValues = z.infer<typeof lectureSchema>;

export const quizSchema = z.object({
  title: z.string().trim().min(1, "Quiz title is required."),
  description: z.string().trim(),
  number: z.number().positive(),
});

export type QuizFormValues = z.infer<typeof quizSchema>;

export const questionSchema = z.object({
  title: z.string().trim().min(1, "Question text is required."),
  answerA: z.string().trim().min(1, "Answer A is required."),
  answerB: z.string().trim().min(1, "Answer B is required."),
  answerC: z.string().trim(),
  answerD: z.string().trim(),
  correctIndex: z.string().min(1, "Select the correct answer."),
});

export type QuestionFormValues = z.infer<typeof questionSchema>;

export const couponSchema = z
  .object({
    code: z.string().trim().min(1, "Coupon code is required."),
    discountPercent: z
      .number()
      .min(1, "Discount must be at least 1%.")
      .max(100, "Discount cannot exceed 100%."),
    startTime: z.string().min(1, "Start time is required."),
    endTime: z.string().min(1, "End time is required."),
  })
  .refine(({ startTime, endTime }) => startTime <= endTime, {
    message: "End time cannot be before start time.",
    path: ["endTime"],
  });

export type CouponFormValues = z.infer<typeof couponSchema>;

export const promotionSchema = z
  .object({
    name: z.string().trim().min(1, "Promotion name is required."),
    discountPercent: z
      .number()
      .min(1, "Discount must be at least 1%.")
      .max(100, "Discount cannot exceed 100%."),
    startTime: z.string().min(1, "Start time is required."),
    endTime: z.string().min(1, "End time is required."),
  })
  .refine(({ startTime, endTime }) => startTime <= endTime, {
    message: "End time cannot be before start time.",
    path: ["endTime"],
  });

export type PromotionFormValues = z.infer<typeof promotionSchema>;

export const orderFilterSchema = z
  .object({
    date: z.string(),
    orderId: z
      .string()
      .trim()
      .pipe(z.union([z.literal(""), z.uuid("Enter the full order ID.")])),
    status: z.string(),
  })
  .refine(
    ({ date, orderId, status }) =>
      date !== "" || (orderId === "" && status === "ALL"),
    { message: "Choose a date to use the other filters.", path: ["date"] }
  );

export type OrderFilterValues = z.infer<typeof orderFilterSchema>;

export const statusReasonSchema = z.object({
  status: z.string().min(1, "Status is required."),
  reason: z.string().trim(),
});

export type StatusReasonFormValues = z.infer<typeof statusReasonSchema>;

export const instructorReplySchema = z.object({
  content: z.string().trim().min(1, "Reply cannot be empty."),
});

export type InstructorReplyFormValues = z.infer<typeof instructorReplySchema>;
