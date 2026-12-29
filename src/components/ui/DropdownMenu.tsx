"use client";

import type {
  ButtonHTMLAttributes,
  KeyboardEvent,
  MouseEvent,
  ReactElement,
  ReactNode,
} from "react";
import { Slot } from "@radix-ui/react-slot";
import { Popover } from "@/components/ui/Popover";
import { cn } from "@/utils/cn";

const ITEM_SELECTOR = '[role="menuitem"]:not([disabled])';

const ITEM_STEPS: Partial<
  Record<string, (current: number, count: number) => number>
> = {
  ArrowDown: (current, count) => (current + 1) % count,
  ArrowUp: (current, count) => (current - 1 + count) % count,
  Home: () => 0,
  End: (_current, count) => count - 1,
};

export interface DropdownMenuProps {
  /** A single button. */
  trigger: ReactElement;
  /** Names the menu for screen readers. */
  label: string;
  children: ReactNode;
  align?: "start" | "end";
}

export function DropdownMenu({
  trigger,
  label,
  children,
  align,
}: DropdownMenuProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const menu = event.currentTarget;
    if (event.key === "Tab") {
      menu.hidePopover();
      return;
    }
    if (event.key === "Escape") {
      // Keeps a Dialog around the menu open.
      event.stopPropagation();
      return;
    }
    const step = ITEM_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const items = [
      ...menu.querySelectorAll<HTMLElement>(ITEM_SELECTOR),
    ].filter((item) => item.checkVisibility());
    const current = items.findIndex((item) => item === document.activeElement);
    items[step(current, items.length)].focus();
  };

  const closeAfterChoice = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest(ITEM_SELECTOR)) {
      event.currentTarget.hidePopover();
    }
  };

  return (
    <Popover
      trigger={trigger}
      align={align}
      role="menu"
      aria-label={label}
      onKeyDown={handleKeyDown}
      onClick={closeAfterChoice}
      className="min-w-48 p-1"
    >
      {children}
    </Popover>
  );
}

export interface DropdownMenuItemProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  destructive?: boolean;
  /** Renders the single child, such as a Link, as the item. */
  asChild?: boolean;
}

export function DropdownMenuItem({
  destructive = false,
  asChild = false,
  className,
  ...props
}: DropdownMenuItemProps) {
  const Component = asChild ? Slot : "button";

  return (
    <Component
      {...(!asChild && { type: "button" })}
      role="menuitem"
      tabIndex={-1}
      className={cn(
        "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-accent focus:bg-accent focus:outline-none disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        destructive && "text-destructive",
        className
      )}
      {...props}
    />
  );
}

export function DropdownMenuSeparator() {
  return <div role="separator" className="-mx-1 my-1 h-px bg-border" />;
}
