"use client";

import { useSearchParams } from "next/navigation";
import {
  Bell,
  HardDrive,
  Percent,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { LeaveGuard } from "@/components/LeaveGuard";
import { SideNav } from "@/components/settings/SideNav";
import { NotificationSettingsCard } from "@/features/admin/components/settings/NotificationSettingsCard";
import { PasswordPolicyCard } from "@/features/admin/components/settings/PasswordPolicyCard";
import { RevenueShareCard } from "@/features/admin/components/settings/RevenueShareCard";
import { SignInLockCard } from "@/features/admin/components/settings/SignInLockCard";
import { StorageCard } from "@/features/admin/components/settings/StorageCard";
import {
  SYSTEM_SETTINGS_GROUPS,
  findSystemSettingsGroup,
  systemSettingsGroupHref,
  type SystemSettingsGroup,
} from "@/features/admin/systemSettingsGroups";
import { useMessages } from "@/i18n/LanguageProvider";
import { useUnsavedStore } from "@/store/unsavedStore";

const GROUP_ICONS: Record<SystemSettingsGroup, LucideIcon> = {
  security: ShieldCheck,
  share: Percent,
  notifications: Bell,
  storage: HardDrive,
};

export function SystemSettingsView() {
  const { admin } = useMessages();
  const openGroup = findSystemSettingsGroup(useSearchParams());
  const { requestLeave, discardUnsaved, discardCount } = useUnsavedStore();

  const showGroup = (href: string) =>
    requestLeave(() => {
      discardUnsaved();
      window.history.pushState(null, "", href);
    });

  return (
    <div className="flex max-w-6xl flex-col gap-6 pb-8 text-sm">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">
          {admin.menu.settings}
        </h1>
        <p className="text-muted-foreground">
          {admin.settings.groupTexts[openGroup]}
        </p>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[200px_minmax(0,1fr)] md:items-start xl:gap-12">
        <SideNav
          label={admin.menu.settings}
          parts={SYSTEM_SETTINGS_GROUPS.map((group) => ({
            value: group,
            label: admin.settings.groups[group],
            icon: GROUP_ICONS[group],
            href: systemSettingsGroupHref(group),
          }))}
          openPart={openGroup}
          onOpen={showGroup}
        />
        {/* All groups stay in the page, so the browser's back button keeps what was typed. */}
        <div key={discardCount}>
          <div hidden={openGroup !== "security"} className="space-y-6">
            <PasswordPolicyCard />
            <SignInLockCard />
          </div>
          <div hidden={openGroup !== "share"}>
            <RevenueShareCard />
          </div>
          <div hidden={openGroup !== "notifications"}>
            <NotificationSettingsCard />
          </div>
          <div hidden={openGroup !== "storage"}>
            <StorageCard />
          </div>
        </div>
      </div>
      <LeaveGuard />
    </div>
  );
}
