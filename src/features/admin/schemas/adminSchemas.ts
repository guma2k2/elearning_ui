import { z } from "zod";

export const keywordFilterSchema = z.object({
  keyword: z.string(),
});

export type KeywordFilterValues = z.infer<typeof keywordFilterSchema>;

export const statusSearchFilterSchema = z.object({
  keyword: z.string(),
  status: z.string(),
});

export type StatusSearchFilterValues = z.infer<typeof statusSearchFilterSchema>;

export const adminUserSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  email: z.email("Please enter a valid email address."),
  gender: z.enum(["MALE", "FEMALE"]),
  role: z.string().min(1, "Role is required."),
  active: z.boolean(),
  password: z
    .string()
    .refine(
      (value) => value === "" || value.length >= 6,
      "Password must be at least 6 characters."
    ),
});

export type AdminUserFormValues = z.infer<typeof adminUserSchema>;

export const adminProfileSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  email: z.email("Please enter a valid email address."),
  gender: z.enum(["MALE", "FEMALE"]),
  password: z
    .string()
    .refine(
      (value) => value === "" || value.length >= 6,
      "Password must be at least 6 characters."
    ),
});

export type AdminProfileFormValues = z.infer<typeof adminProfileSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required."),
  description: z.string().trim(),
  parentId: z.string(),
  isPublish: z.boolean(),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;

export const topicSchema = z.object({
  name: z.string().trim().min(1, "Topic name is required."),
  isPublish: z.boolean(),
  categoriesText: z.string().trim(),
});

export type TopicFormValues = z.infer<typeof topicSchema>;

export const courseCreateSchema = z.object({
  title: z.string().trim().min(1, "Course title is required."),
  categoryId: z.string().min(1, "Category is required."),
  topicId: z.string().min(1, "Topic is required."),
  price: z.number().min(0, "Price must be 0 or greater."),
  free: z.boolean(),
});

export type CourseCreateFormValues = z.infer<typeof courseCreateSchema>;

export const courseLandingSchema = z.object({
  title: z.string().trim().min(1, "Course title is required."),
  headline: z.string().trim(),
  description: z.string().trim(),
  level: z.string(),
  categoryId: z.string().min(1, "Category is required."),
  topicId: z.string().min(1, "Topic is required."),
  price: z.number().min(0, "Price must be 0 or greater."),
  free: z.boolean(),
  isPublish: z.boolean(),
});

export type CourseLandingFormValues = z.infer<typeof courseLandingSchema>;

export const sectionSchema = z.object({
  title: z.string().trim().min(1, "Section title is required."),
  objective: z.string().trim(),
  number: z.number().int().min(1),
});

export type SectionFormValues = z.infer<typeof sectionSchema>;

export const lectureSchema = z.object({
  title: z.string().trim().min(1, "Lecture title is required."),
  lectureDetails: z.string().trim(),
  number: z.number().int().min(1),
  duration: z.number().min(0),
});

export type LectureFormValues = z.infer<typeof lectureSchema>;

export const quizSchema = z.object({
  title: z.string().trim().min(1, "Quiz title is required."),
  description: z.string().trim(),
  number: z.number().int().min(1),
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

export const couponSchema = z.object({
  code: z.string().trim().min(1, "Coupon code is required."),
  discountPercent: z
    .number()
    .min(1, "Discount must be at least 1%.")
    .max(100, "Discount cannot exceed 100%."),
  startTime: z.string().min(1, "Start time is required."),
  endTime: z.string().min(1, "End time is required."),
});

export type CouponFormValues = z.infer<typeof couponSchema>;

export const promotionSchema = z.object({
  name: z.string().trim().min(1, "Promotion name is required."),
  discountPercent: z
    .number()
    .min(1, "Discount must be at least 1%.")
    .max(100, "Discount cannot exceed 100%."),
  startTime: z.string().min(1, "Start time is required."),
  endTime: z.string().min(1, "End time is required."),
});

export type PromotionFormValues = z.infer<typeof promotionSchema>;

export const statusReasonSchema = z.object({
  status: z.string().min(1, "Status is required."),
  reason: z.string().trim(),
});

export type StatusReasonFormValues = z.infer<typeof statusReasonSchema>;

export const instructorReplySchema = z.object({
  content: z.string().trim().min(1, "Reply cannot be empty."),
});

export type InstructorReplyFormValues = z.infer<typeof instructorReplySchema>;
