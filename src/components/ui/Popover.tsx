"use client";

import {
  useEffect,
  useId,
  useRef,
  type HTMLAttributes,
  type ReactElement,
} from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/utils/cn";

const GAP = 4;

export interface PopoverProps extends HTMLAttributes<HTMLDivElement> {
  /** A single button. It opens and closes the popover. */
  trigger: ReactElement;
  align?: "start" | "end";
}

/**
 * Uses the browser's popover: it sits above everything, so a scrolling table
 * can't clip it, and it closes with Esc or a click outside.
 */
export function Popover({
  trigger,
  align = "end",
  className,
  children,
  ...props
}: PopoverProps) {
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const button = triggerRef.current;
    const panel = panelRef.current;
    if (!button || !panel) return;

    const placeBelow = () => {
      const rect = button.getBoundingClientRect();
      panel.style.top = `${rect.bottom + GAP}px`;
      if (align === "end") {
        panel.style.right = `${document.documentElement.clientWidth - rect.right}px`;
      } else {
        panel.style.left = `${rect.left}px`;
      }
    };

    const keepOnScreen = () => {
      const rect = panel.getBoundingClientRect();
      const top = button.getBoundingClientRect().top - GAP - rect.height;
      if (rect.bottom > window.innerHeight && top >= 0) {
        panel.style.top = `${top}px`;
      }
      if (rect.left < GAP) {
        panel.style.left = `${GAP}px`;
        panel.style.right = "auto";
      }
    };

    const closeOnScroll = (event: Event) => {
      if (panel.contains(event.target as Node)) return;
      panel.hidePopover();
    };

    const handleBeforeToggle = (event: ToggleEvent) => {
      if (event.newState === "open") placeBelow();
    };

    const handleToggle = (event: ToggleEvent) => {
      if (event.newState === "open") {
        keepOnScreen();
        panel
          .querySelector<HTMLElement>('[role="menuitem"]:not([disabled])')
          ?.focus({ preventScroll: true });
        window.addEventListener("scroll", closeOnScroll, true);
      } else {
        window.removeEventListener("scroll", closeOnScroll, true);
      }
    };

    panel.addEventListener("beforetoggle", handleBeforeToggle);
    panel.addEventListener("toggle", handleToggle);
    return () => {
      panel.removeEventListener("beforetoggle", handleBeforeToggle);
      panel.removeEventListener("toggle", handleToggle);
      window.removeEventListener("scroll", closeOnScroll, true);
    };
  }, [align]);

  return (
    <>
      <Slot ref={triggerRef} popoverTarget={id}>
        {trigger}
      </Slot>
      <div
        ref={panelRef}
        id={id}
        popover="auto"
        className={cn(
          "fixed inset-auto rounded-lg border bg-popover text-popover-foreground shadow-lg",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </>
  );
}
