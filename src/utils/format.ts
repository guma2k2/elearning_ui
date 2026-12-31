import type { Messages } from "@/i18n/en";
import type { Language } from "@/i18n/language";

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});

// Dates look the same in both languages: 18/12/2026 and 18/12/2026, 19:42.
const DATE_LOCALE = "en-GB";

export function formatCurrency(price: number): string {
  return currencyFormatter.format(price);
}

export const BYTES_PER_GB = 1024 ** 3;

/** Such as "12.4 GB", or "340 MB" below 1 GB. Rounds down, so that only a full storage looks full. */
export function formatBytes(bytes: number, language: Language): string {
  return bytes >= BYTES_PER_GB
    ? `${(Math.floor((bytes / BYTES_PER_GB) * 10) / 10).toLocaleString(language)} GB`
    : `${Math.floor(bytes / 1024 ** 2)} MB`;
}

/** Such as "250 MB" or "2 GB". */
export function formatMegabytes(megabytes: number): string {
  return megabytes % 1024 === 0 ? `${megabytes / 1024} GB` : `${megabytes} MB`;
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

/**
 * Converts a UTC time from the API to a datetime-local value.
 * Without a time zone, the browser's is used.
 */
export function toDateTimeLocal(
  utcTimestamp: string,
  timeZone?: string
): string {
  // Swedish dates look like "2026-12-31 23:59:59".
  return new Date(utcTimestamp)
    .toLocaleString("sv-SE", { timeZone })
    .replace(" ", "T");
}

/** Without a time zone, the browser's is used. */
export function formatDate(utcTimestamp: string, timeZone?: string): string {
  return new Date(utcTimestamp).toLocaleDateString(DATE_LOCALE, {
    dateStyle: "short",
    timeZone,
  });
}

/** The same date for everyone, wherever they look at the certificate. */
export function formatCertificateDate(issuedAt: string): string {
  return formatDate(issuedAt, "Asia/Ho_Chi_Minh");
}

/** Without a time zone, the browser's is used. */
export function formatDateTime(
  utcTimestamp: string,
  timeZone?: string
): string {
  return new Date(utcTimestamp).toLocaleString(DATE_LOCALE, {
    dateStyle: "short",
    timeStyle: "short",
    timeZone,
  });
}

/** "2026-11" from the API as the name of the month. It has no time zone. */
export function formatMonth(
  yearMonth: string,
  { monthOfYear }: Messages["sales"]
): string {
  const [year, month] = yearMonth.split("-").map(Number);
  return monthOfYear(month, year);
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
