import axios from "axios";

export interface ApiError {
  code: string;
  message: string;
}

export interface PageResponse<T> {
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  content: T[];
}

export const API_ERROR_CODES = {
  INTERNAL_ERROR: "internal_error",
  BAD_REQUEST: "bad_request",
  ACCOUNT_NOT_VERIFIED: "account_not_verified",
  MFA_NOT_SUPPORTED: "mfa_not_supported",
  PAYMENT_FAILED: "payment_failed",
  PAYMENT_UNDER_REVIEW: "payment_under_review",
  COURSE_NOT_FOUND: "course_not_found",
  COURSE_NOT_ENROLLED: "course_not_enrolled",
  UNAUTHORIZED: "unauthorized",
  QUESTION_NOT_FOUND: "question_not_found",
  ANSWER_NOT_FOUND: "answer_not_found",
  QUIZ_NOT_FOUND: "quiz_not_found",
  UNAUTHENTICATED: "unauthenticated",
  INVALID_COURSE_STATUS: "invalid_course_status",
  COURSE_UNDER_REVIEW: "course_under_review",
  COURSE_CONTENT_CHANGED: "course_content_changed",
  INVALID_ORDER_STATUS: "invalid_order_status",
  VIDEO_NOT_FOUND: "video_not_found",
} as const;

// These codes carry technical text that is not suitable for display.
const TECHNICAL_ERROR_CODES: readonly string[] = [
  API_ERROR_CODES.INTERNAL_ERROR,
  API_ERROR_CODES.BAD_REQUEST,
  "invalid_enum_value",
  "media_upload_failed",
];

const ERROR_MESSAGES: Partial<Record<string, string>> = {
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
};

export function getApiErrorCode(error: unknown): string | undefined {
  return axios.isAxiosError<ApiError>(error)
    ? error.response?.data?.code
    : undefined;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (axios.isAxiosError<Partial<ApiError>>(error)) {
    const { code, message } = error.response?.data ?? {};
    if (!code || TECHNICAL_ERROR_CODES.includes(code)) {
      return fallback;
    }
    // Some backend messages contain an unfilled "%s" placeholder.
    return (
      ERROR_MESSAGES[code] ??
      (message && !message.includes("%s") ? message : fallback)
    );
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
