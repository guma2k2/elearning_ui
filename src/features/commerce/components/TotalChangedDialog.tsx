"use client";

import { ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import type { TotalChange } from "@/features/commerce/hooks/useCheckout";
import { useMessages } from "@/i18n/LanguageProvider";
import { formatCurrency } from "@/utils/format";

interface TotalChangedDialogProps {
  totalChange: TotalChange;
  isPaying: boolean;
  onConfirm: (orderId: string) => void;
  onDecline: () => void;
}

export function TotalChangedDialog({
  totalChange,
  isPaying,
  onConfirm,
  onDecline,
}: TotalChangedDialogProps) {
  const { checkout } = useMessages();
  const { orderId, shownTotal, newTotal, courses } = totalChange;

  return (
    <Dialog open onOpenChange={() => !isPaying && onDecline()}>
      <DialogHeader>
        <DialogTitle>{checkout.changedTitle}</DialogTitle>
        <DialogDescription>{checkout.changedText}</DialogDescription>
      </DialogHeader>

      <div className="flex items-center gap-5 rounded-lg bg-muted px-5 py-4 tabular-nums">
        <div>
          <p className="text-xs text-muted-foreground">{checkout.before}</p>
          <p>
            <s>{formatCurrency(shownTotal)}</s>
          </p>
        </div>
        <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground" />
        <div>
          <p className="text-xs text-muted-foreground">{checkout.now}</p>
          <p className="text-2xl font-bold">{formatCurrency(newTotal)}</p>
        </div>
      </div>

      {courses.length > 0 && (
        <ul className="space-y-1 break-words pt-4 text-sm">
          {courses.map(({ id, title, before, now }) => (
            <li key={id}>
              {checkout.newPrice(
                title,
                formatCurrency(now),
                formatCurrency(before)
              )}
            </li>
          ))}
        </ul>
      )}

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onDecline}
          disabled={isPaying}
        >
          {checkout.dontPay}
        </Button>
        <Button
          type="button"
          size="lg"
          onClick={() => onConfirm(orderId)}
          disabled={isPaying}
        >
          {isPaying && <Loader2 className="h-4 w-4 animate-spin" />}
          {checkout.pay(formatCurrency(newTotal))}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
