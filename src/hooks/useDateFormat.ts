"use client";

import { useAuthStore } from "@/store/authStore";
import { formatDate, formatDateTime } from "@/utils/format";
import { resolveTimeZone } from "@/utils/timeZone";

/** Formats dates in the time zone of the account, or in the browser's without one. */
export function useDateFormat() {
  const savedTimeZone = useAuthStore((state) => state.user?.timezone);
  const timeZone =
    (savedTimeZone && resolveTimeZone(savedTimeZone)) || undefined;

  return {
    /** Undefined for the browser's. */
    timeZone,
    formatDate: (utcTimestamp: string) => formatDate(utcTimestamp, timeZone),
    formatDateTime: (utcTimestamp: string) =>
      formatDateTime(utcTimestamp, timeZone),
  };
}
