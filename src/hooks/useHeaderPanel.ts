"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * A panel that closes with Esc, a click outside and a change of the page. The trigger
 * must be the first link or button in the root, because Esc returns the focus to it.
 */
export function useHeaderPanel() {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [shownPathname, setShownPathname] = useState(pathname);

  if (shownPathname !== pathname) {
    setShownPathname(pathname);
    setIsOpen(false);
  }

  useEffect(() => {
    if (!isOpen) return;

    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const root = rootRef.current;
      if (root?.contains(document.activeElement)) {
        root.querySelector<HTMLElement>("a, button")?.focus();
      }
      setIsOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeWithEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeWithEscape);
    };
  }, [isOpen]);

  return { rootRef, isOpen, setIsOpen };
}
