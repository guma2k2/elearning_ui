export const SETTINGS_PARTS = [
  "profile",
  "language",
  "email",
  "password",
  "security",
] as const;

export type SettingsPart = (typeof SETTINGS_PARTS)[number];

const PART_PARAM = "part";

export function findSettingsPart(
  searchParams: Pick<URLSearchParams, "get">
): SettingsPart {
  const name = searchParams.get(PART_PARAM);
  return SETTINGS_PARTS.find((part) => part === name) ?? "profile";
}

export function settingsPartHref(part: SettingsPart): string {
  return `?${PART_PARAM}=${part}`;
}
