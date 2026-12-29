import { getBrowserTimeZone } from "@/utils/format";

export const VIETNAM_TIME_ZONE = "Asia/Ho_Chi_Minh";

/** Browsers know Vietnam by its old name, the new one, or both. */
function toNewName(timeZone: string): string {
  return timeZone === "Asia/Saigon" ? VIETNAM_TIME_ZONE : timeZone;
}

/** One name for each time zone, or null when this browser does not know it. */
export function resolveTimeZone(timeZone: string): string | null {
  try {
    const { timeZone: resolved } = new Intl.DateTimeFormat("en", {
      timeZone,
    }).resolvedOptions();
    return toNewName(resolved);
  } catch {
    return null;
  }
}

export function getResolvedBrowserTimeZone(): string {
  return toNewName(getBrowserTimeZone());
}

export interface TimeZoneEntry {
  timeZone: string;
  city: string;
  /** For example "+07:00", or null when this browser does not know the time zone. */
  offset: string | null;
}

export function describeTimeZone(timeZone: string): TimeZoneEntry {
  const city = timeZone.split("/").at(-1)?.replaceAll("_", " ") ?? timeZone;
  if (resolveTimeZone(timeZone) === null) {
    return { timeZone, city, offset: null };
  }
  const name = new Intl.DateTimeFormat("en", {
    timeZone,
    timeZoneName: "longOffset",
  })
    .formatToParts(new Date())
    .find((part) => part.type === "timeZoneName")?.value;
  // Some browsers write "GMT" for "GMT+00:00".
  return { timeZone, city, offset: name?.replace("GMT", "") || "+00:00" };
}

/** For example "(UTC+07:00) Ho Chi Minh City". */
export function getTimeZoneLabel(
  { timeZone, city, offset }: TimeZoneEntry,
  vietnamCity: string
): string {
  const name = timeZone === VIETNAM_TIME_ZONE ? vietnamCity : city;
  return offset === null ? name : `(UTC${offset}) ${name}`;
}

function toMinutes(offset: string | null): number {
  const [hours, minutes] = (offset ?? "+00:00").slice(1).split(":").map(Number);
  return (offset?.startsWith("-") ? -1 : 1) * (hours * 60 + minutes);
}

/** Every time zone of this browser and the given one, sorted by the difference to UTC. */
export function listTimeZones(savedTimeZone: string): TimeZoneEntry[] {
  const names = new Set([
    ...Intl.supportedValuesOf("timeZone").map(toNewName),
    "UTC",
    savedTimeZone,
  ]);
  return [...names]
    .map(describeTimeZone)
    .sort(
      (a, b) =>
        toMinutes(a.offset) - toMinutes(b.offset) ||
        a.city.localeCompare(b.city)
    );
}
