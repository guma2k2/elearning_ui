"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import type { TotalChange } from "@/features/commerce/hooks/useCheckout";
import type { PaymentRequest } from "@/types/payment";
import { formatCurrency } from "@/utils/format";

interface TotalChangedDialogProps {
  totalChange: TotalChange;
  isPaying: boolean;
  onConfirm: (paymentRequest: PaymentRequest) => void;
  onCancel: () => void;
}

export function TotalChangedDialog({
  totalChange,
  isPaying,
  onConfirm,
  onCancel,
}: TotalChangedDialogProps) {
  const { shownTotal, newTotal, paymentRequest } = totalChange;

  return (
    <Dialog open onOpenChange={() => !isPaying && onCancel()}>
      <DialogHeader>
        <DialogTitle>The total has changed</DialogTitle>
        <DialogDescription>
          The price changed after you opened this page. Nothing is paid until
          you agree.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Previous total</span>
          <span>{formatCurrency(shownTotal)}</span>
        </div>
        <div className="flex justify-between text-base font-bold">
          <span>New total</span>
          <span>{formatCurrency(newTotal)}</span>
        </div>
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isPaying}
        >
          Do not pay
        </Button>
        <Button
          type="button"
          onClick={() => onConfirm(paymentRequest)}
          disabled={isPaying}
        >
          {isPaying && <Loader2 className="h-4 w-4 animate-spin" />}
          Pay {formatCurrency(newTotal)}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
