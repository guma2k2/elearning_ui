"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { useUserOrdersQuery } from "@/features/commerce/api/commerceApi";
import { PaymentMethodPicker } from "@/features/commerce/components/PaymentMethodPicker";
import { useOpenVnPay } from "@/features/commerce/hooks/useOpenVnPay";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import type { Order } from "@/types/order";
import type { PaymentMethod } from "@/types/payment";
import { transferRoute } from "@/utils/constants";
import { formatCurrency } from "@/utils/format";

const CLOSED_ORDER_CODES: readonly (string | undefined)[] = [
  API_ERROR_CODES.ORDER_EXPIRED,
  API_ERROR_CODES.PAYMENT_ALREADY_PROCESSED,
];

interface PayOrderDialogProps {
  order: Order;
  onClose: () => void;
}

/** Pays an order that was placed before. It never places a new one. */
export function PayOrderDialog({ order, onClose }: PayOrderDialogProps) {
  const { apiErrors, checkout, common, orders } = useMessages();
  const router = useRouter();
  const { refetch: reloadOrders } = useUserOrdersQuery();
  const vnPay = useOpenVnPay();
  const submitOnce = useSubmitOnce(vnPay.isOpening);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("VNPAY");
  const [errorMessage, setErrorMessage] = useState<string>();

  const pay = () => {
    if (paymentMethod === "SEPAY") {
      router.push(transferRoute(order.id));
      return;
    }
    setErrorMessage(undefined);
    vnPay.open(order.id, (error) => {
      const message = getApiErrorMessage(
        error,
        checkout.payPageFailed,
        apiErrors
      );
      if (CLOSED_ORDER_CODES.includes(getApiErrorCode(error))) {
        toast.error(message);
        void reloadOrders();
        onClose();
      } else {
        setErrorMessage(message);
      }
    });
  };

  return (
    <Dialog open onOpenChange={() => !vnPay.isOpening && onClose()}>
      <DialogHeader>
        <DialogTitle>
          <span id="pay-order-title">{checkout.payment}</span>
        </DialogTitle>
        <DialogDescription>{orders.payOnlyOnce}</DialogDescription>
      </DialogHeader>
      <PaymentMethodPicker
        labelId="pay-order-title"
        value={paymentMethod}
        onChange={setPaymentMethod}
        disabled={vnPay.isOpening}
      />
      {errorMessage && (
        <Alert variant="destructive" title={errorMessage} className="mt-4" />
      )}
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onClose}
          disabled={vnPay.isOpening}
        >
          {common.cancel}
        </Button>
        <Button
          type="button"
          size="lg"
          onClick={() => submitOnce(pay)}
          disabled={vnPay.isOpening}
        >
          {vnPay.isOpening && <Loader2 className="h-4 w-4 animate-spin" />}
          {checkout.pay(formatCurrency(order.totalPrice))}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
