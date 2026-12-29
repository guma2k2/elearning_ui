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

export const OAUTH_STATE_COOKIE = "oauth2_state";

export const LANGUAGE_COOKIE = "language";

export const SOCIAL_PROVIDERS = ["google", "github"] as const;

export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number];

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgotpassword",
  FORBIDDEN: "/forbidden",
  ADMIN: "/admin",
  MY_LEARNING: "/my-learning",
  CART: "/cart",
  PROFILE: "/profile",
  PURCHASE_HISTORY: "/purchase-history",
  PAYMENT: "/payment",
  COURSES_SEARCH: "/courses/search",
} as const;

export const PROTECTED_PREFIXES = [
  ROUTES.MY_LEARNING,
  ROUTES.CART,
  ROUTES.PROFILE,
  ROUTES.PURCHASE_HISTORY,
  ROUTES.PAYMENT,
  ROUTES.ADMIN,
] as const;

export const GUEST_ONLY_PATHS = [ROUTES.LOGIN, ROUTES.REGISTER] as const;

export const LEARNING_ROUTE_PATTERN = /^\/course\/[^/]+\/learning(\/|$)/;

export const CART_QUERY_KEY = ["catalog", "carts"] as const;

/** Also the start of the key of each page of the list. */
export const STAFF_COURSES_QUERY_KEY = ["admin", "courses"] as const;

export const MY_LEARNING_QUERY_KEY = ["student", "my-learning"] as const;

export const ORDER_STATUS = {
  SUCCESS: "SUCCESS",
  PENDING: "PENDING",
  FAILURE: "FAILURE",
} as const;

/** Of every code that the API sends by email. */
export const CODE_LENGTH = 6;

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
  COURSES: "/admin/courses",
  COUPONS: "/admin/coupons",
  PROMOTIONS: "/admin/promotions",
  ORDERS: "/admin/orders",
  REVIEWS: "/admin/reviews",
} as const;

const COURSE_CHECK_PREFIX = `${ADMIN_ROUTES.COURSES}/review`;

/** Instructors can open the other pages of the staff area too. */
export const ADMIN_ONLY_PREFIXES = [
  ADMIN_ROUTES.USERS,
  ADMIN_ROUTES.STUDENTS,
  ADMIN_ROUTES.CATEGORIES,
  ADMIN_ROUTES.COUPONS,
  ADMIN_ROUTES.PROMOTIONS,
  ADMIN_ROUTES.ORDERS,
  ADMIN_ROUTES.REVIEWS,
  COURSE_CHECK_PREFIX,
] as const;

export const COURSE_STATUS = {
  PUBLISHED: "PUBLISHED",
  UNDER_REVIEW: "UNDER_REVIEW",
  UNPUBLISHED: "UNPUBLISHED",
} as const;

export const REVIEW_STATUS = {
  PUBLISHED: "PUBLISHED",
  UNDER_REVIEW: "UNDER_REVIEW",
  UNPUBLISHED: "UNPUBLISHED",
} as const;

export const REVIEW_STATUSES = [
  { value: "ALL", label: "All statuses" },
  { value: "PUBLISHED", label: "Published" },
  { value: "UNDER_REVIEW", label: "Under review" },
  { value: "UNPUBLISHED", label: "Unpublished" },
] as const;

export const ADMIN_ORDER_STATUSES = [
  { value: "ALL", label: "All statuses" },
  { value: "SUCCESS", label: "Success" },
  { value: "PENDING", label: "Pending" },
  { value: "FAILURE", label: "Failed" },
] as const;

export const USER_ROLE_OPTIONS = [
  { value: ROLES.ADMIN, label: "Admin" },
  { value: ROLES.INSTRUCTOR, label: "Instructor" },
] as const;

export const COURSE_LEVEL_VALUES = [
  "Beginner",
  "Intermediate",
  "Expert",
  "AllLevel",
] as const;

export type CourseLevel = (typeof COURSE_LEVEL_VALUES)[number];

/** The API returns an empty level until one is saved. */
export const DEFAULT_COURSE_LEVEL = "AllLevel";

export const RATING_FILTER_VALUES = ["4.5", "4.0", "3.5", "3.0"] as const;

export function categorySearchRoute(category: string, child?: string): string {
  const params = new URLSearchParams({
    catName: category,
    ...(child && { categoryName: child }),
  });
  return `${ROUTES.COURSES_SEARCH}?${params.toString()}`;
}

export function courseDetailRoute(id: number | string): string {
  return `/courses/${id}`;
}

export function cartRoute(couponCode?: string): string {
  return withCouponCode(ROUTES.CART, couponCode);
}

export function cartCheckoutRoute(couponCode?: string): string {
  return withCouponCode(`${ROUTES.PAYMENT}/checkout`, couponCode);
}

export function courseCheckoutRoute(
  courseId: number,
  couponCode?: string
): string {
  return withCouponCode(
    `${ROUTES.PAYMENT}/checkout/course/${courseId}`,
    couponCode
  );
}

function withCouponCode(route: string, couponCode?: string): string {
  return couponCode
    ? `${route}?couponCode=${encodeURIComponent(couponCode)}`
    : route;
}

export function courseLearningRoute(slug: string): string {
  return `/course/${encodeURIComponent(slug)}/learning`;
}

export function adminCourseCheckRoute(courseId: number): string {
  return `${COURSE_CHECK_PREFIX}/${courseId}`;
}

export function adminCourseEditRoute(courseId: number | string): string {
  return `/admin/courses/edit/${courseId}`;
}

export function adminCourseQuestionsRoute(courseId: number | string): string {
  return `${adminCourseEditRoute(courseId)}?part=questions`;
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
  // Browsers read "/\example.com" like "//example.com", so they have to decide.
  const origin = "http://localhost";
  if (!raw?.startsWith("/") || !URL.canParse(raw, origin)) {
    return null;
  }
  return new URL(raw, origin).origin === origin ? raw : null;
}

/** Keeps the page that a visitor came from while they sign in or create an account. */
export function withRedirect(route: string, redirectTo?: string): string {
  return redirectTo
    ? `${route}?redirect=${encodeURIComponent(redirectTo)}`
    : route;
}

export function verifyEmailRoute(email: string, redirectTo?: string): string {
  return withRedirect(
    `/verify/${encodeURIComponent(email)}/register`,
    redirectTo
  );
}
