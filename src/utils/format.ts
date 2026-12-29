import type { Messages } from "@/i18n/en";
import type { Language } from "@/i18n/language";

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});

// Dates look the same in both languages: 18/12/2026 and 18/12/2026, 19:42.
const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "short" });

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "short",
  timeStyle: "short",
});

export function formatCurrency(price: number): string {
  return currencyFormatter.format(price);
}

export function formatDuration(seconds: number): string {
  const wholeSeconds = Math.floor(seconds);
  const minutes = Math.floor(wholeSeconds / 60);
  const remaining = wholeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

export function formatRating(rating: number, language: Language): string {
  return rating.toLocaleString(language, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

/** Formats the length of a course. The API returns null when it is unknown. */
export function formatTotalDuration(
  totalSeconds: number | null,
  { hour, minute, second }: Messages["course"]["durationUnits"]
): string {
  const wholeSeconds = Math.floor(totalSeconds ?? 0);
  const hours = Math.floor(wholeSeconds / 3600);
  const minutes = Math.floor((wholeSeconds % 3600) / 60);
  const seconds = wholeSeconds % 60;
  if (hours > 0) {
    return minutes > 0
      ? `${hours}${hour} ${minutes}${minute}`
      : `${hours}${hour}`;
  }
  return seconds > 0
    ? `${minutes}${minute} ${seconds}${second}`
    : `${minutes}${minute}`;
}

export function getBrowserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/** Converts a UTC time from the API to a datetime-local value in the browser's time zone. */
export function toDateTimeLocal(utcTimestamp: string): string {
  const date = new Date(utcTimestamp);
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 19);
}

export function formatDate(utcTimestamp: string): string {
  return dateFormatter.format(new Date(utcTimestamp));
}

export function formatDateTime(utcTimestamp: string): string {
  return dateTimeFormatter.format(new Date(utcTimestamp));
}

/** Splits "yyyy-MM-dd" into the separate fields the API expects. */
export function splitDate(isoDate: string): {
  day: number;
  month: number;
  year: number;
} {
  const [year, month, day] = isoDate.split("-").map(Number);
  return { day, month, year };
}
