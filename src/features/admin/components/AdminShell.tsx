"use client";

import type { ReactNode } from "react";
import {
  Award,
  Banknote,
  BookOpen,
  FolderTree,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  Percent,
  ReceiptText,
  SlidersHorizontal,
  Star,
  Tag,
  Undo2,
  User,
  Users,
} from "lucide-react";
import { StaffLayout } from "@/components/layout/StaffLayout";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AuthUser } from "@/types/auth";
import { ADMIN_ROUTES } from "@/utils/constants";

interface AdminShellProps {
  user: AuthUser;
  children: ReactNode;
}

export function AdminShell({ user, children }: AdminShellProps) {
  const { menu, role } = useMessages().admin;

  return (
    <StaffLayout
      user={user}
      roleLabel={role}
      homeHref={ADMIN_ROUTES.DASHBOARD}
      items={[
        {
          label: menu.dashboard,
          href: ADMIN_ROUTES.DASHBOARD,
          icon: LayoutDashboard,
        },
        { label: menu.courses, href: ADMIN_ROUTES.COURSES, icon: BookOpen },
        { label: menu.reviews, href: ADMIN_ROUTES.REVIEWS, icon: Star },
        { label: menu.orders, href: ADMIN_ROUTES.ORDERS, icon: ReceiptText },
        { label: menu.payments, href: ADMIN_ROUTES.PAYMENTS, icon: Banknote },
        { label: menu.refunds, href: ADMIN_ROUTES.REFUNDS, icon: Undo2 },
        { label: menu.payouts, href: ADMIN_ROUTES.PAYOUTS, icon: Landmark },
        { label: menu.coupons, href: ADMIN_ROUTES.COUPONS, icon: Tag },
        {
          label: menu.promotions,
          href: ADMIN_ROUTES.PROMOTIONS,
          icon: Percent,
        },
        {
          label: menu.categories,
          href: ADMIN_ROUTES.CATEGORIES,
          icon: FolderTree,
        },
        {
          label: menu.students,
          href: ADMIN_ROUTES.STUDENTS,
          icon: GraduationCap,
        },
        {
          label: menu.certificates,
          href: ADMIN_ROUTES.CERTIFICATES,
          icon: Award,
        },
        { label: menu.staff, href: ADMIN_ROUTES.USERS, icon: Users },
        {
          label: menu.settings,
          href: ADMIN_ROUTES.SETTINGS,
          icon: SlidersHorizontal,
        },
        { label: menu.profile, href: ADMIN_ROUTES.PROFILE, icon: User },
      ]}
    >
      {children}
    </StaffLayout>
  );
}
