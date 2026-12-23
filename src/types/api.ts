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
  PAYMENT_FAILED: "payment_failed",
} as const;

// These codes carry technical text that is not suitable for display.
const TECHNICAL_ERROR_CODES: readonly string[] = [
  API_ERROR_CODES.INTERNAL_ERROR,
  API_ERROR_CODES.BAD_REQUEST,
  "invalid_enum_value",
];

const ERROR_MESSAGES: Partial<Record<string, string>> = {
  unauthenticated: "Please sign in to continue.",
  invalid_token: "Your session has expired. Please sign in again.",
  unauthorized: "You do not have permission to do this.",
  auth_error: "Incorrect email or password.",
  user_email_duplicated: "This email is already in use.",
  account_not_verified:
    "This account is not verified yet. Check your email for a new code.",
  account_already_verified: "This account is already verified.",
  account_disabled: "Your account has been disabled.",
  student_not_found: "No student account uses this email.",
  invalid_code: "The code is wrong or has already been used.",
  code_expired: "The code has expired. Please request a new one.",
  staff_password_login_required:
    "Admins and instructors must sign in with a password.",
  coupon_not_found: "This coupon does not exist.",
  coupon_expired: "This coupon is not active.",
  payment_already_processed:
    "This order was already processed. Please create a new one.",
  question_already_answered: "Answered questions cannot be deleted.",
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
