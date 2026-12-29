"use client";

import { useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { AdminDrawer } from "@/components/layout/AdminDrawer";
import {
  AdminSidebar,
  type AdminNavItem,
} from "@/components/layout/AdminSidebar";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";
import { cn } from "@/utils/cn";
import { ADMIN_ROUTES } from "@/utils/constants";

interface StaffLayoutProps {
  roleLabel: string;
  items: ReadonlyArray<AdminNavItem>;
  /** The right part of the top bar. */
  tools: ReactNode;
  className?: string;
  children: ReactNode;
}

/** The menu and the top bar around the pages of admins and instructors. */
export function StaffLayout({
  roleLabel,
  items,
  tools,
  className,
  children,
}: StaffLayoutProps) {
  const pathname = usePathname();
  const { staff } = useMessages();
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
    <div className={cn("flex min-h-screen", className)}>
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
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background px-4 sm:px-6 lg:px-8">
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
          {tools}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
