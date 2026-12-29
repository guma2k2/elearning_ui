"use client";

import { useState, type MouseEvent, type ToggleEvent } from "react";
import { Bell } from "lucide-react";
import { NotificationList } from "@/components/layout/NotificationList";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Popover } from "@/components/ui/Popover";
import { useUnreadCountQuery } from "@/hooks/useNotifications";
import { useMessages } from "@/i18n/LanguageProvider";

const MAX_SHOWN_COUNT = 99;

/** The bell. Only for people who are signed in. */
export function NotificationMenu() {
  const { notifications: texts } = useMessages();
  const [isOpen, setIsOpen] = useState(false);
  const countQuery = useUnreadCountQuery();
  // An old number after a failed reload would be wrong.
  const unreadCount = countQuery.isSuccess ? countQuery.data : 0;

  const handleToggle = (event: ToggleEvent<HTMLDivElement>) => {
    const isNowOpen = event.newState === "open";
    setIsOpen(isNowOpen);
    if (isNowOpen) void countQuery.refetch();
  };

  const closeAfterChoice = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest("a")) {
      event.currentTarget.hidePopover();
    }
  };

  return (
    <Popover
      role="dialog"
      aria-label={texts.title}
      className="w-96 max-w-[calc(100vw-1rem)]"
      onToggle={handleToggle}
      onClick={closeAfterChoice}
      trigger={
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={
            unreadCount > 0 ? texts.titleWithCount(unreadCount) : texts.title
          }
        >
          <Bell className="h-[18px] w-[18px]" />
          {unreadCount > 0 && (
            <Badge className="absolute right-px top-px h-4 min-w-4 justify-center rounded-full px-1 text-[10px]">
              {unreadCount > MAX_SHOWN_COUNT
                ? `${MAX_SHOWN_COUNT}+`
                : unreadCount}
            </Badge>
          )}
        </Button>
      }
    >
      {isOpen && <NotificationList unreadCount={unreadCount} />}
    </Popover>
  );
}
