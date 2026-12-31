import type { AuthUser } from "@/types/auth";
import type { Coupon } from "@/types/cart";
import type { QuestionType } from "@/types/course";
import type { Order } from "@/types/order";
import type { PasswordPolicy } from "@/types/passwordPolicy";
import type { ROLES } from "@/utils/constants";

export type StaffRole = typeof ROLES.ADMIN | typeof ROLES.INSTRUCTOR;

export interface DashboardStats {
  totalOrders: number;
  totalReviews: number;
  totalCourses: number;
  totalStudents: number;
}

export interface TimeStatistic {
  name: string;
  total: number;
}

export interface CourseStatistic {
  courseId: number;
  course: string;
  quantity: number;
  price: number;
}

export interface AdminUser {
  id: number;
  photoUrl: string;
  email: string;
  firstName: string;
  lastName: string;
  active: boolean;
  gender: AuthUser["gender"];
  dateOfBirth: string;
  role: StaffRole;
  mfaEnabled: boolean;
}

/** When editing, the API keeps the email and password that are left out. */
export interface StaffPayload {
  email?: string;
  password?: string;
  /** Only for a new account. It cannot be changed later. */
  role?: StaffRole;
  firstName: string;
  lastName: string;
  gender: string;
  day: number;
  month: number;
  year: number;
}

export interface ChangeOwnEmailRequest {
  currentPassword: string;
  newEmail: string;
}

export interface AdminStudent {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  photo: string;
  active: boolean;
  gender: string;
  dateOfBirth: string;
  mfaEnabled: boolean;
}

export interface CategoryPost {
  name: string;
  description?: string;
  isPublish: boolean;
  parentId?: number;
}

export interface Promotion {
  id: number;
  name: string;
  discountPercent: number;
  startTime: string;
  endTime: string;
}

export interface PromotionPost {
  name: string;
  discountPercent: number;
  startTime: string;
  endTime: string;
  timezone: string;
}

export interface CourseAssignPromotion {
  id: number;
  title: string;
  assigned: boolean;
}

export interface AdminCoupon extends Coupon {
  maxUses: number | null;
  usedCount: number;
}

export interface CouponPost {
  code: string;
  discountPercent: number;
  startTime: string;
  endTime: string;
  timezone: string;
  /** Leaving it out removes the limit. */
  maxUses: number | null;
}

export interface SectionPost {
  id?: number;
  title: string;
  number: number;
  objective: string;
  courseId: number;
}

export interface LecturePost {
  id?: number;
  title: string;
  number: number;
  sectionId: number;
  /** The id of an uploaded video. Leaving it out removes the video. */
  video?: string;
  lectureDetails: string;
  duration: number;
}

export interface QuizPost {
  id?: number;
  title: string;
  number: number;
  description?: string;
  sectionId: number;
}

/** Without an id, the API adds a new answer. */
export interface AnswerPost {
  id?: number;
  answerText: string;
  reason: string;
  correct: boolean;
}

export interface QuestionPost {
  title: string;
  type: QuestionType;
  quizId: number;
  answers: AnswerPost[];
}

export interface CourseUpdatePayload {
  title: string;
  headline?: string;
  description?: string;
  level: string;
  categoryId: number;
  price: number;
  free: boolean;
  /** An empty string keeps the current image; leaving it out clears it. */
  image: string;
  objectives?: string[];
  requirements?: string[];
  targetAudiences?: string[];
}

export interface CourseCreateInput {
  title: string;
  categoryId: number;
  level: string;
  price: number;
  free: boolean;
}

export interface AdminOrder extends Order {
  reasonFailed: string | null;
}

export interface MediaStorageLimits {
  /** For all videos, images and files together. */
  maxTotalGb: number;
  maxVideoMb: number;
}

export interface MediaStorage extends MediaStorageLimits {
  usedBytes: number;
}

export interface VideoUpload {
  id: string;
  uploadUrl: string;
  headers: Record<string, string>;
}

export interface PasswordPolicySettings extends PasswordPolicy {
  /** When false, a new password only needs 8 characters. */
  enabled: boolean;
}

interface NotificationChannels {
  /** On the website: in the bell. */
  realtime: boolean;
  email: boolean;
}

export type NotificationSettings = Record<
  | "purchaseCompleted"
  | "newQuestion"
  | "newAnswer"
  | "courseReviewed"
  | "paymentActionRequired",
  NotificationChannels
>;

export interface RevenueShareSettings {
  /** What an instructor gets of each sale, from 0 to 100. */
  instructorPercent: number;
}

export interface SignInLockSettings {
  enabled: boolean;
  /** Wrong passwords until the lock. */
  threshold: number;
  lockoutMinutes: number;
  /** Minutes without a wrong password until the count starts again. */
  resetAfterMinutes: number;
}
