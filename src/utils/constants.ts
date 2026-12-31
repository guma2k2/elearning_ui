export const ROLES = {
  ADMIN: "ROLE_ADMIN",
  INSTRUCTOR: "ROLE_INSTRUCTOR",
  STUDENT: "ROLE_STUDENT",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ADMIN_ROLES: readonly string[] = [ROLES.ADMIN, ROLES.INSTRUCTOR];

export const SITES = {
  STUDENT: "student",
  INSTRUCTOR: "instructor",
  ADMIN: "admin",
} as const;

export type Site = (typeof SITES)[keyof typeof SITES];

/** Without a slash at the end. */
export type SiteAddresses = Record<Site, string>;

export const AUTH_COOKIES = {
  TOKEN: "auth_token",
  ROLE: "auth_role",
  USER: "auth_user",
} as const;

export const OAUTH_STATE_COOKIE = "oauth2_state";

/** Holds a sign-in that still needs a code. It gives no access by itself. */
export const SIGN_IN_CHALLENGE_COOKIE = "sign_in_challenge";

export const LANGUAGE_COOKIE = "language";

export const SOCIAL_PROVIDERS = ["google", "github"] as const;

export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number];

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  LOGIN_CODE: "/login/code",
  REGISTER: "/register",
  VERIFY: "/verify",
  OAUTH: "/oauth",
  FORGOT_PASSWORD: "/forgotpassword",
  FORBIDDEN: "/forbidden",
  ADMIN: "/admin",
  MY_LEARNING: "/my-learning",
  CART: "/cart",
  PROFILE: "/profile",
  PURCHASE_HISTORY: "/purchase-history",
  PAYMENT: "/payment",
  COURSES_SEARCH: "/courses/search",
  CERTIFICATES: "/certificates",
} as const;

export const PROTECTED_PREFIXES = [
  ROUTES.MY_LEARNING,
  ROUTES.CART,
  ROUTES.PROFILE,
  ROUTES.PURCHASE_HISTORY,
  ROUTES.PAYMENT,
  ROUTES.ADMIN,
] as const;

export const GUEST_ONLY_PATHS = [
  ROUTES.LOGIN,
  ROUTES.LOGIN_CODE,
  ROUTES.REGISTER,
] as const;

/** The other pages are only on the student site, except for the lesson page. */
export const STAFF_SITE_PREFIXES = [
  ROUTES.ADMIN,
  ROUTES.LOGIN,
  ROUTES.FORBIDDEN,
  ROUTES.CERTIFICATES,
] as const;

/** The route that leads to the page after it, on the student site. */
export const STUDENT_SITE_REDIRECT = "/api/student-site";

/** On the staff sites, these open the sign-in page. Only students can use them. */
export const STUDENT_SIGN_IN_PREFIXES = [
  ROUTES.REGISTER,
  ROUTES.VERIFY,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.OAUTH,
] as const;

export const LEARNING_ROUTE_PATTERN = /^\/course\/[^/]+\/learning(\/|$)/;

export const CART_QUERY_KEY = ["catalog", "carts"] as const;

/** Also the start of the key of each page of the list. */
export const STAFF_COURSES_QUERY_KEY = ["admin", "courses"] as const;

export const MY_LEARNING_QUERY_KEY = ["student", "my-learning"] as const;

export const PASSWORD_POLICY_QUERY_KEY = ["password-policy"] as const;

export const MEDIA_STORAGE_QUERY_KEY = ["media-storage"] as const;

export const TWO_STEP_QUERY_KEY = ["two-step"] as const;

/** Start of the keys of all questions on the lesson page. */
export const LEARNING_QUESTIONS_QUERY_KEY = ["learning", "questions"] as const;

/** Start of the keys of all questions in the course editor. */
export const TEACH_QUESTIONS_QUERY_KEY = ["teach", "questions"] as const;

export const NOTIFICATIONS_QUERY_KEY = ["notifications"] as const;

export const SESSIONS_QUERY_KEY = ["sessions"] as const;

export const ORDER_STATUS = {
  SUCCESS: "SUCCESS",
  PENDING: "PENDING",
  FAILURE: "FAILURE",
} as const;

/** The API sends this text in every language when an order has no coupon. */
export const NO_COUPON = "No coupon";

/** Of every code from an email or an authenticator app. */
export const CODE_LENGTH = 6;

export const ADMIN_ROUTES = {
  DASHBOARD: "/admin",
  USERS: "/admin/users",
  STUDENTS: "/admin/students",
  CERTIFICATES: "/admin/certificates",
  PROFILE: "/admin/profile",
  CATEGORIES: "/admin/categories",
  COURSES: "/admin/courses",
  COUPONS: "/admin/coupons",
  PROMOTIONS: "/admin/promotions",
  ORDERS: "/admin/orders",
  PAYMENTS: "/admin/payments",
  REFUNDS: "/admin/refunds",
  EARNINGS: "/admin/earnings",
  PAYOUTS: "/admin/payouts",
  REVIEWS: "/admin/reviews",
  SETTINGS: "/admin/settings",
} as const;

export function transferRoute(orderId: string): string {
  return `${ROUTES.PAYMENT}/transfer/${orderId}`;
}

const COURSE_CHECK_PREFIX = `${ADMIN_ROUTES.COURSES}/review`;

/** Instructors can open the other pages of the staff area too. */
export const ADMIN_ONLY_PREFIXES = [
  ADMIN_ROUTES.USERS,
  ADMIN_ROUTES.STUDENTS,
  ADMIN_ROUTES.CERTIFICATES,
  ADMIN_ROUTES.CATEGORIES,
  ADMIN_ROUTES.COUPONS,
  ADMIN_ROUTES.PROMOTIONS,
  ADMIN_ROUTES.ORDERS,
  ADMIN_ROUTES.PAYMENTS,
  ADMIN_ROUTES.REFUNDS,
  ADMIN_ROUTES.PAYOUTS,
  ADMIN_ROUTES.REVIEWS,
  ADMIN_ROUTES.SETTINGS,
  COURSE_CHECK_PREFIX,
] as const;

export const INSTRUCTOR_ONLY_PREFIXES = [ADMIN_ROUTES.EARNINGS] as const;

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

/** The guide of the API promises 16 capital letters and digits. */
export const CERTIFICATE_CODE_PATTERN = /^[A-Z0-9]{16}$/;

export function certificateRoute(code: string): string {
  return `${ROUTES.CERTIFICATES}/${code}`;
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

/** Where an account with this role signs in. */
export function getSiteForRole(role: string): Site {
  switch (role) {
    case ROLES.ADMIN:
      return SITES.ADMIN;
    case ROLES.INSTRUCTOR:
      return SITES.INSTRUCTOR;
    default:
      return SITES.STUDENT;
  }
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
    `${ROUTES.VERIFY}/${encodeURIComponent(email)}/register`,
    redirectTo
  );
}
