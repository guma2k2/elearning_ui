import type { Coupon } from "@/types/cart";
import type { Answer, QuestionType } from "@/types/course";
import type { Order } from "@/types/order";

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
  gender: string;
  dateOfBirth: string;
  role: string;
}

export interface AdminUserPayload {
  /** Leave out for the own account, together with the password. */
  email?: string;
  password?: string;
  /** Only when creating a user. It cannot be changed later. */
  role?: string;
  firstName: string;
  lastName: string;
  gender: string;
  active: boolean;
  photo: string;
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

export interface QuestionPost {
  id?: number;
  title: string;
  type: QuestionType;
  quizId: number;
  answers: Answer[];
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

export type CourseAction =
  | { type: "submit" | "unpublish" }
  | { type: "approve"; contentUpdatedAt: string | null }
  | { type: "refuse"; reason: string };

export interface AdminOrder extends Order {
  reasonFailed: string | null;
}

export interface OrderFilters {
  /** Both are dates in the time zone of the browser. */
  from: string;
  to: string;
  orderId: string;
  status: string;
}

export interface VideoUpload {
  id: string;
  uploadUrl: string;
  headers: Record<string, string>;
}
