import axios from "axios";

export interface ApiError {
  statusCode?: string;
  title?: string;
  details?: string;
  fieldErrors?: string[];
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (axios.isAxiosError<ApiError>(error)) {
    const details = error.response?.data?.details;
    if (details) {
      return details;
    }
    if (error.response?.data?.title) {
      return error.response.data.title;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
