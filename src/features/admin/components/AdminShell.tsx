"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  FolderTree,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Percent,
  ReceiptText,
  Star,
  Tag,
  Tags,
  User,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { authBffClient } from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import type { AuthUser } from "@/types/auth";
import { ADMIN_ROUTES, ROLES, ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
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
  { label: "Topics", href: ADMIN_ROUTES.TOPICS, icon: Tags, adminOnly: true },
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
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeUser = storeUser ?? user;
  const isAdmin = activeUser.role === ROLES.ADMIN;
  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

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

  const renderNav = () => (
    <nav className="flex flex-1 flex-col gap-1 p-3">
      {visibleItems.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === ADMIN_ROUTES.DASHBOARD
            ? pathname === ADMIN_ROUTES.DASHBOARD
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="hidden w-64 shrink-0 flex-col bg-slate-900 text-slate-100 lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-slate-800 px-5">
          <span className="text-lg font-bold tracking-tight">E-Learning</span>
          <Badge variant="secondary" className="bg-slate-800 text-slate-200">
            {isAdmin ? "Admin" : "Instructor"}
          </Badge>
        </div>
        {renderNav()}
        <div className="border-t border-slate-800 p-3">
          <Link
            href={ROUTES.HOME}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <Home className="h-4 w-4" />
            Storefront
          </Link>
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col bg-slate-900 text-slate-100">
            <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
              <span className="text-lg font-bold">E-Learning</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="rounded p-1 text-slate-300 hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNav()}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-background px-4 sm:px-6">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="ml-auto flex items-center gap-3">
            <Link
              href={ADMIN_ROUTES.PROFILE}
              className="hidden text-sm font-medium hover:text-primary sm:inline"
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
