"use client";

import { PasswordPolicyCard } from "@/features/admin/components/settings/PasswordPolicyCard";
import { SignInLockCard } from "@/features/admin/components/settings/SignInLockCard";
import { useMessages } from "@/i18n/LanguageProvider";

export function SystemSettingsView() {
  const { admin } = useMessages();

  return (
    <div className="flex max-w-4xl flex-col gap-6 pb-8 text-sm">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">
          {admin.menu.settings}
        </h1>
        <p className="text-muted-foreground">{admin.settings.text}</p>
      </div>
      <PasswordPolicyCard />
      <SignInLockCard />
    </div>
  );
}
