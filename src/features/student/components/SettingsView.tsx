"use client";

import { useSearchParams } from "next/navigation";
import {
  useChangePasswordMutation,
  useUpdateProfileMutation,
} from "@/features/student/api/studentApi";
import { FormCardSkeleton } from "@/components/skeletons/FormCardSkeleton";
import { EmailSettings } from "@/features/student/components/EmailSettings";
import { PasswordSettings } from "@/components/settings/PasswordSettings";
import { PlaceSettings } from "@/components/settings/PlaceSettings";
import { ProfileSettings } from "@/components/settings/ProfileSettings";
import { SecuritySettings } from "@/components/settings/SecuritySettings";
import { SettingsNav } from "@/components/settings/SettingsNav";
import { findSettingsPart } from "@/utils/settingsParts";
import { useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/store/authStore";
import type { AuthUser } from "@/types/auth";

function StudentProfile({ user, isOpen }: { user: AuthUser; isOpen: boolean }) {
  const { settings } = useMessages();
  return (
    <ProfileSettings
      user={user}
      mutation={useUpdateProfileMutation(user.id)}
      text={settings.profileText}
      isOpen={isOpen}
    />
  );
}

export function SettingsView() {
  const { settings } = useMessages();
  const part = findSettingsPart(useSearchParams());
  const user = useAuthStore((state) => state.user);
  const passwordMutation = useChangePasswordMutation();

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-12 pt-8 text-sm sm:px-6 lg:px-8 lg:pb-[72px] lg:pt-10">
      <h1 className="text-balance text-3xl font-bold tracking-tight">
        {settings.title}
      </h1>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[240px_minmax(0,640px)] md:items-start md:gap-12">
        <SettingsNav openPart={part} />
        {user ? (
          // All parts stay in the page, so what was typed in them is kept.
          <div>
            <StudentProfile user={user} isOpen={part === "profile"} />
            <PlaceSettings
              user={user}
              text={settings.placeText}
              isOpen={part === "language"}
            />
            <EmailSettings
              currentEmail={user.email}
              isOpen={part === "email"}
            />
            <PasswordSettings
              mutation={passwordMutation}
              text={settings.passwordText}
              isOpen={part === "password"}
            />
            <SecuritySettings isStudent isOpen={part === "security"} />
          </div>
        ) : (
          <FormCardSkeleton fields={4} />
        )}
      </div>
    </div>
  );
}
