"use client";

import { Home, type LucideIcon } from "lucide-react";
import { GuardedLink } from "@/components/layout/GuardedLink";
import { Badge } from "@/components/ui/Badge";
import { useMessages } from "@/i18n/LanguageProvider";
import { useSite } from "@/providers/SiteProvider";
import { cn } from "@/utils/cn";

const LINK_CLASS =
  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inverse-foreground";
const IDLE_LINK_CLASS =
  "text-inverse-muted hover:bg-inverse-raised hover:text-inverse-foreground";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface AdminSidebarProps {
  roleLabel: string;
  items: ReadonlyArray<AdminNavItem>;
  activeHref: string;
  /** Closes the drawer that holds the sidebar below 1024px. */
  onNavigate?: () => void;
}

export function AdminSidebar({
  roleLabel,
  items,
  activeHref,
  onNavigate,
}: AdminSidebarProps) {
  const { staff } = useMessages();
  const { addresses } = useSite();

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-inverse text-inverse-foreground">
      <div className="flex h-16 shrink-0 items-center gap-2 border-b border-inverse-raised px-5">
        <span className="text-lg font-bold tracking-tight">E-Learning</span>
        <Badge
          variant="secondary"
          className="bg-inverse-raised text-inverse-foreground"
        >
          {roleLabel}
        </Badge>
      </div>
      <nav
        aria-label={roleLabel}
        className="flex flex-1 flex-col gap-1 overflow-y-auto p-3 [scrollbar-color:transparent_transparent] [scrollbar-width:thin] hover:[scrollbar-color:color-mix(in_oklab,var(--inverse-muted)_40%,transparent)_transparent] focus-within:[scrollbar-color:color-mix(in_oklab,var(--inverse-muted)_40%,transparent)_transparent]"
      >
        {items.map((item) => {
          const active = item.href === activeHref;
          return (
            <GuardedLink
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                LINK_CLASS,
                active ? "bg-primary text-primary-foreground" : IDLE_LINK_CLASS
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" aria-hidden />
              {item.label}
            </GuardedLink>
          );
        })}
      </nav>
      <div className="border-t border-inverse-raised p-3">
        <GuardedLink
          href={addresses.student}
          onClick={onNavigate}
          className={cn(LINK_CLASS, IDLE_LINK_CLASS)}
        >
          <Home className="h-4 w-4" aria-hidden />
          {staff.storefront}
        </GuardedLink>
      </div>
    </aside>
  );
}
