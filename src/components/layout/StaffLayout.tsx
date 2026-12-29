"use client";

import { useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { AccountMenu } from "@/components/layout/AccountMenu";
import { AdminDrawer } from "@/components/layout/AdminDrawer";
import {
  AdminSidebar,
  type AdminNavItem,
} from "@/components/layout/AdminSidebar";
import { GuardedLink } from "@/components/layout/GuardedLink";
import { LanguageMenu } from "@/components/layout/LanguageMenu";
import { NotificationMenu } from "@/components/layout/NotificationMenu";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/store/authStore";
import type { AuthUser } from "@/types/auth";
import { ADMIN_ROUTES } from "@/utils/constants";

interface StaffLayoutProps {
  roleLabel: string;
  items: ReadonlyArray<AdminNavItem>;
  /** Where the name of the website leads on phones. */
  homeHref: string;
  /** The user that the server knows, until the store is ready. */
  user: AuthUser;
  children: ReactNode;
}

/** The menu and the top bar around the pages of admins and instructors. */
export function StaffLayout({
  roleLabel,
  items,
  homeHref,
  user,
  children,
}: StaffLayoutProps) {
  const pathname = usePathname();
  const { staff } = useMessages();
  const storeUser = useAuthStore((state) => state.user);
  const drawerRef = useRef<HTMLDialogElement>(null);

  const sidebarProps = {
    roleLabel,
    items,
    activeHref:
      items.find(
        ({ href }) =>
          href !== ADMIN_ROUTES.DASHBOARD && pathname.startsWith(href)
      )?.href ?? ADMIN_ROUTES.DASHBOARD,
  };

  return (
    <div className="flex min-h-screen">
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
        <header className="sticky top-0 z-30 flex h-16 items-center gap-1 border-b bg-background px-4 sm:gap-2 sm:px-6 lg:px-8">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => drawerRef.current?.showModal()}
            aria-label={staff.openNavigation}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <GuardedLink
            href={homeHref}
            className="shrink-0 whitespace-nowrap rounded-md text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          >
            E-Learning
          </GuardedLink>
          <div className="ml-auto flex items-center sm:gap-1">
            <LanguageMenu />
            {storeUser && <NotificationMenu />}
            <AccountMenu user={storeUser ?? user} isInStaffArea />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
