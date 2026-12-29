export const en = {
  site: {
    title: "E-Learning Platform",
    description:
      "Online courses with videos and quizzes, taught by experienced instructors.",
  },
  common: {
    tryAgain: "Try again",
    backToHome: "Back to home",
    viewAll: "View all",
    findCourse: "Find a course",
    signIn: "Sign in",
    originalPrice: "Original price",
    free: "Free",
    closeMessage: "Close message",
    messages: "Messages",
  },
  language: {
    label: "Language",
    saveFailed: "Unable to change the language. Please try again.",
  },
  header: {
    menu: "Menu",
    categories: "Categories",
    categoriesFailed: "Unable to load the categories.",
    noCategories: "There are no categories yet.",
    searchPlaceholder: "Search for courses...",
    searchLabel: "Search for courses",
    searchButton: "Search",
    account: "Account",
    accountOf: (name: string) => `Account of ${name}`,
    getStarted: "Get started",
    profile: "Profile",
    myLearning: "My learning",
    purchaseHistory: "Purchase history",
    admin: "Admin",
    signOut: "Sign out",
    signedOut: "Signed out.",
  },
  cart: {
    title: "Shopping cart",
    titleWithCount: (count: number) =>
      `Shopping cart, ${count} ${count === 1 ? "course" : "courses"}`,
    totalBeforeCoupon: "Total before coupon",
    goToCart: "Go to cart",
    empty: "Your cart is empty.",
  },
  footer: {
    label: "Footer",
    home: "Home",
    browseCourses: "Browse courses",
    signUp: "Sign up",
  },
  errorPages: {
    failedTitle: "Something went wrong",
    failedText: "An unexpected error occurred while loading this page.",
    notFoundTitle: "Page not found",
    notFoundText:
      "The page you are looking for does not exist or has been moved.",
    forbiddenTitle: "Access denied",
    forbiddenText: "You do not have permission to view this page.",
  },
  apiErrors: {
    unauthenticated: "Please sign in to continue.",
    invalid_token: "Your session has expired. Please sign in again.",
    unauthorized: "You do not have permission to do this.",
    auth_error: "Incorrect email or password.",
    user_email_duplicated: "This email is already in use.",
    account_not_verified: "This account is not verified yet.",
    account_already_verified: "This account is already verified.",
    account_disabled: "Your account has been disabled.",
    student_not_found: "No student account uses this email.",
    invalid_code: "The code is wrong or has expired.",
    staff_password_login_required:
      "Admins and instructors must sign in with a password.",
    course_not_found: "This course is not available anymore.",
    course_already_enrolled: "You already own this course.",
    course_not_enrolled: "You are not enrolled in this course.",
    lecture_has_no_video: "This lecture has no video.",
    quiz_not_gradable: "This quiz has no question that can be graded yet.",
    question_lecture_not_found: "This question does not exist anymore.",
    review_already_exists: "You have already reviewed this course.",
    coupon_not_found: "This coupon does not exist.",
    coupon_expired: "This coupon is not active.",
    coupon_used_up: "This coupon has no uses left.",
    coupon_already_used: "You have already used this coupon.",
    order_expired:
      "This order was not paid in time. Please order again.",
    payment_already_processed:
      "This order was already processed. Check your purchase history before ordering again.",
    question_already_answered: "Answered questions cannot be deleted.",
    invalid_course_status:
      "The status of this course has changed in the meantime. Check it before you continue.",
    course_under_review:
      "This course is under review and cannot be edited.",
    course_content_changed:
      "This course was edited after you opened it. Look at the new version before you decide.",
    invalid_order_status:
      "This order cannot be cancelled anymore. Its status has changed or it was paid.",
    video_not_found:
      "The uploaded video is no longer available. Save again to upload it once more.",
    video_not_uploaded:
      "The video has not arrived in the storage yet. Save again in a moment.",
    media_type_not_allowed: "This file type is not allowed.",
    max_upload_size_exceeded: "This file is too big.",
    promotion_conflict:
      "This course is already in this promotion or in one that overlaps with it.",
  },
};

export type Messages = typeof en;
