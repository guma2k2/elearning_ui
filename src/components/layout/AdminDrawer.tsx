"use client";

import type { ReactNode, RefObject } from "react";
import { X } from "lucide-react";
import { useMessages } from "@/i18n/LanguageProvider";

interface AdminDrawerProps {
  /** Opens with showModal(), which keeps focus inside and closes with Esc. */
  dialogRef: RefObject<HTMLDialogElement | null>;
  children: ReactNode;
}

export function AdminDrawer({ dialogRef, children }: AdminDrawerProps) {
  const { staff } = useMessages();

  return (
    <dialog
      ref={dialogRef}
      aria-label={staff.navigation}
      onClick={(event) => {
        // The content fills the dialog, so only the backdrop hits the dialog itself.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="h-dvh max-h-none backdrop:bg-black/50"
    >
      <button
        type="button"
        onClick={() => dialogRef.current?.close()}
        aria-label={staff.closeNavigation}
        className="absolute right-2 top-4 rounded-md p-1.5 text-inverse-muted hover:bg-inverse-raised hover:text-inverse-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inverse-foreground"
      >
        <X className="h-5 w-5" />
      </button>
      {children}
    </dialog>
  );
}
