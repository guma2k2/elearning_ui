export const SYSTEM_SETTINGS_GROUPS = [
  "security",
  "share",
  "notifications",
  "storage",
] as const;

export type SystemSettingsGroup = (typeof SYSTEM_SETTINGS_GROUPS)[number];

const GROUP_PARAM = "group";

export function findSystemSettingsGroup(
  searchParams: Pick<URLSearchParams, "get">
): SystemSettingsGroup {
  const name = searchParams.get(GROUP_PARAM);
  return SYSTEM_SETTINGS_GROUPS.find((group) => group === name) ?? "security";
}

export function systemSettingsGroupHref(group: SystemSettingsGroup): string {
  return `?${GROUP_PARAM}=${group}`;
}
