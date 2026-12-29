"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { useMessages } from "@/i18n/LanguageProvider";

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  destructive?: boolean;
  isPending?: boolean;
  /** Why it did not work. The dialog stays open to show it. */
  error?: string;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  destructive = false,
  isPending = false,
  error,
}: ConfirmDialogProps) {
  const { common } = useMessages();
  // Two fast clicks arrive before the button is disabled.
  const isConfirmedRef = useRef(false);
  useEffect(() => {
    if (!isPending) isConfirmedRef.current = false;
  }, [isPending]);

  const handleConfirm = () => {
    if (isConfirmedRef.current) return;
    isConfirmedRef.current = true;
    onConfirm();
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!isPending) onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      {error && <Alert variant="destructive" title={error} />}
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => onOpenChange(false)}
        >
          {common.cancel}
        </Button>
        <Button
          type="button"
          variant={destructive ? "destructive" : "default"}
          disabled={isPending}
          onClick={handleConfirm}
        >
          {isPending && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}
          {confirmLabel}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
