"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  FolderTree,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Percent,
  ReceiptText,
  Star,
  Tag,
  User,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import type { AdminNavItem } from "@/components/layout/AdminSidebar";
import { GuardedLink } from "@/components/layout/GuardedLink";
import { StaffLayout } from "@/components/layout/StaffLayout";
import { Button } from "@/components/ui/Button";
import { authBffClient } from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import { useUnsavedStore } from "@/store/unsavedStore";
import type { AuthUser } from "@/types/auth";
import { ADMIN_ROUTES, ROUTES } from "@/utils/constants";

const NAV_ITEMS: readonly AdminNavItem[] = [
  { label: "Dashboard", href: ADMIN_ROUTES.DASHBOARD, icon: LayoutDashboard },
  { label: "Users", href: ADMIN_ROUTES.USERS, icon: Users },
  { label: "Students", href: ADMIN_ROUTES.STUDENTS, icon: GraduationCap },
  { label: "Categories", href: ADMIN_ROUTES.CATEGORIES, icon: FolderTree },
  { label: "Courses", href: ADMIN_ROUTES.COURSES, icon: BookOpen },
  { label: "Coupons", href: ADMIN_ROUTES.COUPONS, icon: Tag },
  { label: "Promotions", href: ADMIN_ROUTES.PROMOTIONS, icon: Percent },
  { label: "Orders", href: ADMIN_ROUTES.ORDERS, icon: ReceiptText },
  { label: "Reviews", href: ADMIN_ROUTES.REVIEWS, icon: Star },
  { label: "Profile", href: ADMIN_ROUTES.PROFILE, icon: User },
];

interface AdminShellProps {
  user: AuthUser;
  children: ReactNode;
}

export function AdminShell({ user, children }: AdminShellProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const requestLeave = useUnsavedStore((state) => state.requestLeave);
  const storeUser = useAuthStore((state) => state.user);
  const activeUser = storeUser ?? user;

  const logoutMutation = useMutation({
    mutationFn: () => authBffClient.post("/logout"),
    onSuccess: () => {
      clearAuth();
      queryClient.clear();
      toast.success("Signed out.");
      router.push(ROUTES.LOGIN);
      router.refresh();
    },
  });

  return (
    <StaffLayout
      roleLabel="Admin"
      items={NAV_ITEMS}
      className="bg-muted/30"
      tools={
        <div className="ml-auto flex items-center gap-3">
          <GuardedLink
            href={ADMIN_ROUTES.PROFILE}
            className="hidden rounded-md text-sm font-medium hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:inline"
          >
            {activeUser.firstName} {activeUser.lastName}
          </GuardedLink>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => requestLeave(() => logoutMutation.mutate())}
            disabled={logoutMutation.isPending}
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </div>
      }
    >
      {children}
    </StaffLayout>
  );
}
