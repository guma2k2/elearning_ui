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
  ACCOUNT_DISABLED: "account_disabled",
  STUDENT_NOT_FOUND: "student_not_found",
  USER_EMAIL_DUPLICATED: "user_email_duplicated",
  PASSWORD_POLICY_VIOLATED: "password_policy_violated",
  INVALID_CODE: "invalid_code",
  CURRENT_PASSWORD_INCORRECT: "current_password_incorrect",
  REVIEW_ALREADY_EXISTS: "review_already_exists",
  AUTH_ERROR: "auth_error",
  MFA_CHALLENGE_EXPIRED: "mfa_challenge_expired",
  MFA_ALREADY_ENABLED: "mfa_already_enabled",
  MFA_NOT_ENABLED: "mfa_not_enabled",
  SESSION_NOT_FOUND: "session_not_found",
  TOO_MANY_REQUESTS: "too_many_requests",
  PAYMENT_FAILED: "payment_failed",
  PAYMENT_UNDER_REVIEW: "payment_under_review",
  ORDER_NOT_FOUND: "order_not_found",
  ORDER_EXPIRED: "order_expired",
  PAYMENT_NOT_FOUND: "payment_not_found",
  PAYMENT_ALREADY_PROCESSED: "payment_already_processed",
  PAYMENT_NOT_IN_REVIEW: "payment_not_in_review",
  PAYOUT_NOTHING_TO_PAY: "payout_nothing_to_pay",
  PAYOUT_AMOUNT_CHANGED: "payout_amount_changed",
  TRANSACTION_NOT_FOUND: "transaction_not_found",
  COURSE_NOT_FOUND: "course_not_found",
  COURSE_TITLE_DUPLICATED: "course_title_duplicated",
  QUESTION_LECTURE_NOT_FOUND: "question_lecture_not_found",
  COURSE_NOT_ENROLLED: "course_not_enrolled",
  CERTIFICATE_NOT_FOUND: "certificate_not_found",
  UNAUTHORIZED: "unauthorized",
  QUESTION_NOT_FOUND: "question_not_found",
  ANSWER_NOT_FOUND: "answer_not_found",
  INVALID_CORRECT_ANSWERS: "invalid_correct_answers",
  QUIZ_NOT_FOUND: "quiz_not_found",
  SECTION_NOT_FOUND: "section_not_found",
  LECTURE_NOT_FOUND: "lecture_not_found",
  UNAUTHENTICATED: "unauthenticated",
  INVALID_TOKEN: "invalid_token",
  INVALID_COURSE_STATUS: "invalid_course_status",
  COURSE_UNDER_REVIEW: "course_under_review",
  COURSE_CONTENT_CHANGED: "course_content_changed",
  INVALID_ORDER_STATUS: "invalid_order_status",
  MAX_UPLOAD_SIZE_EXCEEDED: "max_upload_size_exceeded",
  MEDIA_STORAGE_FULL: "media_storage_full",
  VIDEO_NOT_FOUND: "video_not_found",
  CATEGORY_NOT_FOUND: "category_not_found",
  CATEGORY_NAME_DUPLICATED: "category_name_duplicated",
  PARENT_CATEGORY_NOT_FOUND: "parent_category_not_found",
  COUPON_CODE_DUPLICATED: "coupon_code_duplicated",
  PROMOTION_NOT_FOUND: "promotion_not_found",
  PROMOTION_CONFLICT: "promotion_conflict",
} as const;

/** After these, a sign-in that waits for a code must start again. */
export const SIGN_IN_ENDED_CODES: readonly string[] = [
  API_ERROR_CODES.MFA_CHALLENGE_EXPIRED,
  API_ERROR_CODES.AUTH_ERROR,
  API_ERROR_CODES.ACCOUNT_DISABLED,
];

// These codes carry technical text that is not suitable for display.
const TECHNICAL_ERROR_CODES: readonly string[] = [
  API_ERROR_CODES.INTERNAL_ERROR,
  API_ERROR_CODES.BAD_REQUEST,
  "invalid_enum_value",
  "media_upload_failed",
];

export function getApiErrorCode(error: unknown): string | undefined {
  return axios.isAxiosError<ApiError>(error)
    ? error.response?.data?.code
    : undefined;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
  errorMessages: Partial<Record<string, string>>
): string {
  if (axios.isAxiosError<Partial<ApiError>>(error)) {
    const { code, message } = error.response?.data ?? {};
    if (!code || TECHNICAL_ERROR_CODES.includes(code)) {
      return fallback;
    }
    // Some backend messages contain an unfilled "%s" placeholder.
    return (
      errorMessages[code] ??
      (message && !message.includes("%s") ? message : fallback)
    );
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
