"use client";

import type { ReactNode } from "react";
import { BookOpen, LayoutDashboard, User } from "lucide-react";
import { AccountMenu } from "@/components/layout/AccountMenu";
import { GuardedLink } from "@/components/layout/GuardedLink";
import { LanguageMenu } from "@/components/layout/LanguageMenu";
import { StaffLayout } from "@/components/layout/StaffLayout";
import { useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/store/authStore";
import type { AuthUser } from "@/types/auth";
import { ADMIN_ROUTES } from "@/utils/constants";

interface TeachShellProps {
  user: AuthUser;
  children: ReactNode;
}

export function TeachShell({ user, children }: TeachShellProps) {
  const { teach } = useMessages();
  const storeUser = useAuthStore((state) => state.user);

  return (
    <StaffLayout
      roleLabel={teach.role}
      items={[
        {
          label: teach.dashboard,
          href: ADMIN_ROUTES.DASHBOARD,
          icon: LayoutDashboard,
        },
        { label: teach.courses, href: ADMIN_ROUTES.COURSES, icon: BookOpen },
        { label: teach.profile, href: ADMIN_ROUTES.PROFILE, icon: User },
      ]}
      tools={
        <>
          <GuardedLink
            href={ADMIN_ROUTES.COURSES}
            className="rounded-md text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          >
            E-Learning
          </GuardedLink>
          <div className="ml-auto flex items-center gap-1">
            <LanguageMenu />
            <AccountMenu user={storeUser ?? user} isInStaffArea />
          </div>
        </>
      }
    >
      {children}
    </StaffLayout>
  );
}
