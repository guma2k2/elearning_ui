"use client";

import type { ReactNode } from "react";
import { BookOpen, Landmark, LayoutDashboard, User } from "lucide-react";
import { StaffLayout } from "@/components/layout/StaffLayout";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AuthUser } from "@/types/auth";
import { ADMIN_ROUTES } from "@/utils/constants";

interface TeachShellProps {
  user: AuthUser;
  children: ReactNode;
}

export function TeachShell({ user, children }: TeachShellProps) {
  const { teach } = useMessages();

  return (
    <StaffLayout
      user={user}
      roleLabel={teach.role}
      homeHref={ADMIN_ROUTES.COURSES}
      items={[
        {
          label: teach.dashboard,
          href: ADMIN_ROUTES.DASHBOARD,
          icon: LayoutDashboard,
        },
        { label: teach.courses, href: ADMIN_ROUTES.COURSES, icon: BookOpen },
        { label: teach.earnings, href: ADMIN_ROUTES.EARNINGS, icon: Landmark },
        { label: teach.profile, href: ADMIN_ROUTES.PROFILE, icon: User },
      ]}
    >
      {children}
    </StaffLayout>
  );
}
