import type { Answer } from "@/types/course";

export interface PageResponse<T> {
  pageNum: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  content: T[];
}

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
  stt?: number;
  course: string;
  quantity: number;
  price: number;
}

export interface AdminUser {
  id: number;
  photoURL: string;
  email: string;
  firstName: string;
  lastName: string;
  active: boolean;
  gender: string;
  dateOfBirth: string;
  role: string;
}

export interface AdminUserPost {
  id?: number;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  role: string;
  active: boolean;
  photo: string;
  password: string;
}

export interface AdminStudent {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  photo: string;
  active: boolean;
  gender?: string;
  dateOfBirth?: string;
}

export interface CategoryPost {
  id?: number;
  name: string;
  description?: string;
  isPublish: boolean;
  parentId?: number | null;
}

export interface Topic {
  id: number;
  name: string;
  isPublish: boolean;
  categories: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TopicPost {
  id?: number;
  name: string;
  isPublish: boolean;
  categories: string[];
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
}

export interface CourseAssignPromotion {
  id: number;
  title: string;
  assigned: boolean;
}

export interface CouponPost {
  code: string;
  discountPercent: number;
  startTime: string;
  endTime: string;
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
  video?: string;
  lectureDetails?: string;
  duration?: number;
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
  quizId: number;
  answers: Answer[];
}

export interface CourseAdminPayload {
  id?: number;
  title: string;
  headline?: string;
  description?: string;
  level?: string;
  categoryId: number;
  topicId: number;
  price: number;
  free: boolean;
  isPublish?: boolean;
  image?: string;
  objectives?: string[];
  requirements?: string[];
  targetAudiences?: string[];
}
