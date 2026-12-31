"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type {
  MediaStorage,
  MediaStorageLimits,
  NotificationSettings,
  PasswordPolicySettings,
  RevenueShareSettings,
  SignInLockSettings,
} from "@/types/admin";
import {
  MEDIA_STORAGE_QUERY_KEY,
  PASSWORD_POLICY_QUERY_KEY,
} from "@/utils/constants";

interface SettingsGroups {
  "password-policy": PasswordPolicySettings;
  "account-lockout": SignInLockSettings;
  "revenue-share": RevenueShareSettings;
  notifications: NotificationSettings;
  "media-storage": MediaStorage;
}

/** What is sent to save a group. The storage in use can only be read. */
interface SettingsChanges extends Omit<SettingsGroups, "media-storage"> {
  "media-storage": MediaStorageLimits;
}

const settingsKey = (group: keyof SettingsGroups) =>
  ["admin", "settings", group] as const;

export function useSettingsQuery<TGroup extends keyof SettingsGroups>(
  group: TGroup
) {
  return useQuery({
    queryKey: settingsKey(group),
    queryFn: async () => {
      const response = await axiosClient.get<SettingsGroups[TGroup]>(
        `/admin/settings/${group}`
      );
      return response.data;
    },
    // A form must not start with old values. Another admin may have changed them.
    gcTime: 0,
  });
}

export function useSaveSettingsMutation<TGroup extends keyof SettingsGroups>(
  group: TGroup
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (settings: SettingsChanges[TGroup]) => {
      const response = await axiosClient.put<SettingsGroups[TGroup]>(
        `/admin/settings/${group}`,
        settings
      );
      return response.data;
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(settingsKey(group), saved);
      if (group === "password-policy") {
        // Forms for a new password in this tab must use the new rules.
        void queryClient.invalidateQueries({
          queryKey: PASSWORD_POLICY_QUERY_KEY,
        });
      }
      if (group === "media-storage") {
        // The lesson editor in this tab must show the new video limit.
        void queryClient.invalidateQueries({
          queryKey: MEDIA_STORAGE_QUERY_KEY,
        });
      }
    },
  });
}
