"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  useCreateOrderMutation,
  useVnPayUrlMutation,
  useWaitForEnrollmentMutation,
} from "@/features/commerce/api/commerceApi";
import { commerceKeys } from "@/features/commerce/api/commerceKeys";
import { getApiErrorCode } from "@/types/api";
import type { OrderPost } from "@/types/order";
import type { PaymentRequest } from "@/types/payment";
import { ROUTES } from "@/utils/constants";

const COUPON_ERROR_CODES: readonly string[] = [
  "coupon_not_found",
  "coupon_expired",
  "coupon_used_up",
  "coupon_already_used",
];

interface PlaceOrderInput {
  orderPost: OrderPost;
  bankCode: string;
  shownTotal: number;
}

export interface TotalChange {
  shownTotal: number;
  newTotal: number;
  paymentRequest: PaymentRequest;
}

export function useCheckout() {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const createOrderMutation = useCreateOrderMutation();
  const enrollmentMutation = useWaitForEnrollmentMutation();
  const vnPayUrlMutation = useVnPayUrlMutation();
  const { reset: resetVnPayUrl } = vnPayUrlMutation;
  const [totalChange, setTotalChange] = useState<TotalChange | null>(null);
  // Two fast clicks can both arrive before the button is rendered as disabled.
  const isLocked = useRef(false);

  // The browser can restore this page as it was left when the student comes back from VNPay.
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        resetVnPayUrl();
        setTotalChange(null);
        isLocked.current = false;
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [resetVnPayUrl]);

  const loadCurrentPrices = () => {
    void queryClient.invalidateQueries({ queryKey: commerceKeys.carts() });
    void queryClient.invalidateQueries({ queryKey: commerceKeys.checkout() });
  };

  const cancelTotalChange = () => {
    setTotalChange(null);
    isLocked.current = false;
    loadCurrentPrices();
  };

  const openVnPay = (paymentRequest: PaymentRequest) => {
    vnPayUrlMutation.mutate(paymentRequest, {
      onSuccess: (paymentUrl) => window.location.assign(paymentUrl),
      onError: cancelTotalChange,
    });
  };

  const placeOrder = ({
    orderPost,
    bankCode,
    shownTotal,
  }: PlaceOrderInput) => {
    if (isLocked.current) {
      return;
    }
    isLocked.current = true;
    createOrderMutation.mutate(orderPost, {
      onSuccess: (order) => {
        if (order.totalPrice === 0) {
          enrollmentMutation.mutate(order, {
            onSuccess: (isEnrolled) => {
              toast.success(
                isEnrolled
                  ? "Your order is complete."
                  : "Your order is placed. The course will appear here in a moment."
              );
              router.push(ROUTES.MY_LEARNING);
            },
          });
          return;
        }
        const paymentRequest: PaymentRequest = {
          orderId: order.id,
          ...(bankCode && { bankCode }),
        };
        if (order.totalPrice !== shownTotal) {
          setTotalChange({
            shownTotal,
            newTotal: order.totalPrice,
            paymentRequest,
          });
          return;
        }
        openVnPay(paymentRequest);
      },
      onError: (error) => {
        isLocked.current = false;
        loadCurrentPrices();
        // The API would refuse this coupon again, so continue without it.
        if (COUPON_ERROR_CODES.includes(getApiErrorCode(error) ?? "")) {
          router.replace(pathname);
        }
      },
    });
  };

  // Success counts as busy, because the browser needs a moment to open the next page.
  const isOpeningVnPay =
    vnPayUrlMutation.isPending || vnPayUrlMutation.isSuccess;
  const isCompleting =
    enrollmentMutation.isPending || enrollmentMutation.isSuccess;

  return {
    placeOrder,
    isBusy: createOrderMutation.isPending || isCompleting || isOpeningVnPay,
    isCompleting,
    isOpeningVnPay,
    totalChange,
    confirmTotalChange: openVnPay,
    cancelTotalChange,
  };
}
