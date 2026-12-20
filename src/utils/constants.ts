export const ROLES = {
  ADMIN: "ROLE_ADMIN",
  INSTRUCTOR: "ROLE_INSTRUCTOR",
  STUDENT: "ROLE_STUDENT",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ADMIN_ROLES: readonly string[] = [ROLES.ADMIN, ROLES.INSTRUCTOR];

export const AUTH_COOKIES = {
  TOKEN: "auth_token",
  ROLE: "auth_role",
  USER: "auth_user",
} as const;

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgotpassword",
  PASSWORD_CONFIRM: "/password-confirm",
  AUTHENTICATE: "/authenticate",
  FORBIDDEN: "/forbidden",
  ADMIN: "/admin",
  MY_LEARNING: "/my-learning",
  CART: "/cart",
  PROFILE: "/profile",
  PURCHASE_HISTORY: "/purchase-history",
  PAYMENT: "/payment",
  COURSES_SEARCH: "/courses/search",
  WHITEBOARD: "/whiteboard",
} as const;

export const PROTECTED_PREFIXES = [
  ROUTES.MY_LEARNING,
  ROUTES.CART,
  ROUTES.PROFILE,
  ROUTES.PURCHASE_HISTORY,
  ROUTES.PAYMENT,
  "/meeting",
  "/classrooms",
  "/exercise",
  ROUTES.ADMIN,
] as const;

export const GUEST_ONLY_PATHS = [ROUTES.LOGIN, ROUTES.REGISTER] as const;

export const LEARNING_ROUTE_PATTERN = /^\/course\/[^/]+\/learning(\/|$)/;

export const CART_QUERY_KEY = ["catalog", "carts"] as const;

export const MY_LEARNING_QUERY_KEY = ["student", "my-learning"] as const;

export const ORDER_STATUS = {
  SUCCESS: "SUCCESS",
  PENDING: "PENDING",
  CANCEL: "CANCEL",
  FAILURE: "FAILURE",
} as const;

export const GENDERS = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
] as const;

export const ADMIN_ROUTES = {
  DASHBOARD: "/admin",
  USERS: "/admin/users",
  STUDENTS: "/admin/students",
  PROFILE: "/admin/profile",
  CATEGORIES: "/admin/categories",
  TOPICS: "/admin/topics",
  COURSES: "/admin/courses",
  COUPONS: "/admin/coupons",
  PROMOTIONS: "/admin/promotions",
  ORDERS: "/admin/orders",
  REVIEWS: "/admin/reviews",
} as const;

export const COURSE_STATUSES = [
  { value: "ALL", label: "All Statuses" },
  { value: "PUBLISHED", label: "Published" },
  { value: "UNDER_REVIEW", label: "Under Review" },
  { value: "UNPUBLISHED", label: "Unpublished" },
  { value: "DRAFT", label: "Draft" },
] as const;

export const REVIEW_STATUSES = [
  { value: "ALL", label: "All Statuses" },
  { value: "PUBLISHED", label: "Published" },
  { value: "UNDER_REVIEW", label: "Under Review" },
  { value: "UNPUBLISHED", label: "Unpublished" },
] as const;

export const ADMIN_ORDER_STATUSES = [
  { value: "ALL", label: "All Statuses" },
  { value: "SUCCESS", label: "Success" },
  { value: "PENDING", label: "Pending" },
  { value: "CANCEL", label: "Cancel" },
  { value: "FAILURE", label: "Failure" },
] as const;

export const USER_ROLE_OPTIONS = [
  { value: ROLES.ADMIN, label: "Admin" },
  { value: ROLES.INSTRUCTOR, label: "Instructor" },
] as const;

export const DEFAULT_FEATURED_CATEGORY_ID = 14;

export const COURSE_LEVELS = [
  { value: "AllLevel", label: "All Levels" },
  { value: "Beginner", label: "Beginner" },
  { value: "Intermediate", label: "Intermediate" },
  { value: "Expert", label: "Expert" },
] as const;

export const RATING_FILTER_OPTIONS = [
  { value: "4.5", label: "4.5 & up" },
  { value: "4.0", label: "4.0 & up" },
  { value: "3.5", label: "3.5 & up" },
  { value: "3.0", label: "3.0 & up" },
] as const;

export const PRICE_FILTER_OPTIONS = [
  { value: "0", label: "Paid" },
  { value: "1", label: "Free" },
] as const;

export function courseDetailRoute(id: number | string): string {
  return `/courses/${id}`;
}

export function instructorProfileRoute(id: number | string): string {
  return `/user/${id}`;
}

export function courseLearningRoute(slug: string): string {
  return `/course/${encodeURIComponent(slug)}/learning`;
}

export function classroomCourseRoute(courseId: number | string): string {
  return `/classrooms/course/${courseId}`;
}

export function classroomDetailRoute(
  classroomId: number | string,
  courseId: number | string
): string {
  return `/classrooms/${classroomId}/c/${courseId}`;
}

export function exerciseDetailRoute(
  exerciseId: number | string,
  courseId: number | string
): string {
  return `/exercise/${exerciseId}/detail/c/${courseId}`;
}

export function meetingRoute(meetingId: string): string {
  return `/meeting/${encodeURIComponent(meetingId)}`;
}

export function chatRoomRoute(roomId: string): string {
  return `/chat/${encodeURIComponent(roomId)}`;
}

export function adminCourseEditRoute(courseId: number | string): string {
  return `/admin/courses/edit/${courseId}`;
}

export function adminCourseQuestionsRoute(courseId: number | string): string {
  return `/admin/courses/question/${courseId}`;
}

export function adminPromotionAssignRoute(promotionId: number | string): string {
  return `/admin/promotions/edit/${promotionId}`;
}

export function isAdminRole(role: string | undefined): boolean {
  return role !== undefined && ADMIN_ROLES.includes(role);
}

export function getHomeRouteForRole(role: string | undefined): string {
  return isAdminRole(role) ? ROUTES.ADMIN : ROUTES.HOME;
}

export function getSafeRedirectPath(raw: string | undefined): string | null {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return null;
  }
  return raw;
}
