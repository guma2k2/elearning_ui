"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  FolderTree,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Percent,
  ReceiptText,
  Star,
  Tag,
  User,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  AdminSidebar,
  type AdminNavItem,
} from "@/components/layout/AdminSidebar";
import { Button } from "@/components/ui/Button";
import { AdminDrawer } from "@/features/admin/components/AdminDrawer";
import { authBffClient } from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import type { AuthUser } from "@/types/auth";
import { ADMIN_ROUTES, ROLES, ROUTES } from "@/utils/constants";

interface NavItem extends AdminNavItem {
  adminOnly?: boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: "Dashboard", href: ADMIN_ROUTES.DASHBOARD, icon: LayoutDashboard },
  { label: "Users", href: ADMIN_ROUTES.USERS, icon: Users, adminOnly: true },
  {
    label: "Students",
    href: ADMIN_ROUTES.STUDENTS,
    icon: GraduationCap,
    adminOnly: true,
  },
  {
    label: "Categories",
    href: ADMIN_ROUTES.CATEGORIES,
    icon: FolderTree,
    adminOnly: true,
  },
  { label: "Courses", href: ADMIN_ROUTES.COURSES, icon: BookOpen },
  {
    label: "Coupons",
    href: ADMIN_ROUTES.COUPONS,
    icon: Tag,
    adminOnly: true,
  },
  {
    label: "Promotions",
    href: ADMIN_ROUTES.PROMOTIONS,
    icon: Percent,
    adminOnly: true,
  },
  {
    label: "Orders",
    href: ADMIN_ROUTES.ORDERS,
    icon: ReceiptText,
    adminOnly: true,
  },
  {
    label: "Reviews",
    href: ADMIN_ROUTES.REVIEWS,
    icon: Star,
    adminOnly: true,
  },
  { label: "Profile", href: ADMIN_ROUTES.PROFILE, icon: User },
];

interface AdminShellProps {
  user: AuthUser;
  children: ReactNode;
}

export function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const storeUser = useAuthStore((state) => state.user);
  const drawerRef = useRef<HTMLDialogElement>(null);

  const activeUser = storeUser ?? user;
  const isAdmin = activeUser.role === ROLES.ADMIN;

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

  const sidebarProps = {
    roleLabel: isAdmin ? "Admin" : "Instructor",
    items: NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin),
    activeHref:
      NAV_ITEMS.find(
        ({ href }) =>
          href !== ADMIN_ROUTES.DASHBOARD && pathname.startsWith(href)
      )?.href ?? ADMIN_ROUTES.DASHBOARD,
  };

  return (
    <div className="flex min-h-screen bg-muted/30">
      <div className="sticky top-0 hidden h-screen lg:block">
        <AdminSidebar {...sidebarProps} />
      </div>
      <AdminDrawer dialogRef={drawerRef}>
        <AdminSidebar
          {...sidebarProps}
          onNavigate={() => drawerRef.current?.close()}
        />
      </AdminDrawer>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-background px-4 sm:px-6">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => drawerRef.current?.showModal()}
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="ml-auto flex items-center gap-3">
            <Link
              href={ADMIN_ROUTES.PROFILE}
              className="hidden rounded-md text-sm font-medium hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:inline"
            >
              {activeUser.firstName} {activeUser.lastName}
            </Link>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
