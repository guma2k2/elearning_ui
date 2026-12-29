"use client";

import { useSearchParams } from "next/navigation";
import { PasswordSettings } from "@/components/settings/PasswordSettings";
import { PlaceSettings } from "@/components/settings/PlaceSettings";
import { ProfileSettings } from "@/components/settings/ProfileSettings";
import { SecuritySettings } from "@/components/settings/SecuritySettings";
import { SettingsNav } from "@/components/settings/SettingsNav";
import { FormCardSkeleton } from "@/components/skeletons/FormCardSkeleton";
import {
  useChangePasswordMutation,
  useUpdateProfileMutation,
} from "@/hooks/useStaffAccountMutations";
import { StaffEmailSettings } from "@/components/settings/StaffEmailSettings";
import { useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/store/authStore";
import type { AuthUser } from "@/types/auth";
import { findSettingsPart, type SettingsPart } from "@/utils/settingsParts";

function SettingsForms({ user, part }: { user: AuthUser; part: SettingsPart }) {
  const { settings } = useMessages();
  const profileMutation = useUpdateProfileMutation(user);
  const passwordMutation = useChangePasswordMutation();

  // All parts stay in the page, so what was typed in them is kept.
  return (
    <div>
      <ProfileSettings
        user={user}
        mutation={profileMutation}
        text={settings.staffProfileText}
        isOpen={part === "profile"}
      />
      <PlaceSettings
        user={user}
        text={settings.staffPlaceText}
        isOpen={part === "language"}
      />
      <StaffEmailSettings
        currentEmail={user.email}
        isOpen={part === "email"}
      />
      <PasswordSettings
        mutation={passwordMutation}
        text={settings.staffPasswordText}
        isOpen={part === "password"}
      />
      <SecuritySettings isStudent={false} isOpen={part === "security"} />
    </div>
  );
}

export function StaffSettingsView() {
  const { settings } = useMessages();
  const part = findSettingsPart(useSearchParams());
  const user = useAuthStore((state) => state.user);

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <h1 className="text-3xl font-bold tracking-tight">{settings.title}</h1>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[240px_minmax(0,640px)] md:items-start md:gap-12">
        <SettingsNav openPart={part} />
        {user ? (
          <SettingsForms user={user} part={part} />
        ) : (
          <FormCardSkeleton fields={4} />
        )}
      </div>
    </div>
  );
}
