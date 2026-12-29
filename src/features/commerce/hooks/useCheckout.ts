"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  useCreateOrderMutation,
  useLoadOrderMutation,
  useWaitForEnrollmentMutation,
} from "@/features/commerce/api/commerceApi";
import { commerceKeys } from "@/features/commerce/api/commerceKeys";
import { useOpenVnPay } from "@/features/commerce/hooks/useOpenVnPay";
import {
  getFinalPrice,
  getTotals,
  type PayableCourse,
} from "@/features/commerce/totals";
import { useMessages } from "@/i18n/LanguageProvider";
import { useOrderRefusalStore } from "@/store/orderRefusalStore";
import { getApiErrorCode, getApiErrorMessage } from "@/types/api";
import type { Coupon } from "@/types/cart";
import type { Order } from "@/types/order";
import type { PaymentMethod } from "@/types/payment";
import { ROUTES, cartRoute, transferRoute } from "@/utils/constants";

const COUPON_ERROR_CODES: readonly string[] = [
  "coupon_not_found",
  "coupon_expired",
  "coupon_used_up",
  "coupon_already_used",
];

interface CheckoutInput {
  courses: PayableCourse[];
  coupon?: Coupon;
  isFromCart: boolean;
  paymentMethod: PaymentMethod;
  removeCoupon: () => void;
}

export interface TotalChange {
  orderId: string;
  shownTotal: number;
  newTotal: number;
  /** The courses that cost something else than shown. */
  courses: { id: number; title: string; before: number; now: number }[];
}

export type CheckoutNotice =
  | { type: "refused"; error: unknown; removedCoupon?: string }
  | { type: "notPaid"; reason?: string };

export function useCheckout({
  courses,
  coupon,
  isFromCart,
  paymentMethod,
  removeCoupon,
}: CheckoutInput) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { apiErrors, checkout } = useMessages();
  const createOrderMutation = useCreateOrderMutation();
  const loadOrderMutation = useLoadOrderMutation();
  const enrollmentMutation = useWaitForEnrollmentMutation();
  const vnPay = useOpenVnPay();
  const [isOpeningTransfer, setIsOpeningTransfer] = useState(false);
  const [totalChange, setTotalChange] = useState<TotalChange | null>(null);
  const [notice, setNotice] = useState<CheckoutNotice | null>(null);
  // Two fast clicks can both arrive before the button is rendered as disabled.
  const isLocked = useRef(false);

  // The browser can restore this page as it was left when the student comes back from VNPay.
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setTotalChange(null);
        isLocked.current = false;
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  /** Loads the current prices and lets the student order again. */
  const stop = (reason: CheckoutNotice) => {
    setTotalChange(null);
    setNotice(reason);
    isLocked.current = false;
    void queryClient.invalidateQueries({ queryKey: commerceKeys.carts() });
    void queryClient.invalidateQueries({ queryKey: commerceKeys.checkout() });
  };

  const handleRefusal = (error: unknown) => {
    const isCouponRefused = COUPON_ERROR_CODES.includes(
      getApiErrorCode(error) ?? ""
    );
    const removedCoupon = isCouponRefused ? coupon?.code : undefined;

    stop({ type: "refused", error, removedCoupon });
    if (isFromCart) {
      useOrderRefusalStore.getState().setRefusal({ error, removedCoupon });
      router.replace(cartRoute(isCouponRefused ? undefined : coupon?.code));
    } else if (isCouponRefused) {
      removeCoupon();
    }
  };

  const payOrder = (orderId: string) => {
    if (paymentMethod === "SEPAY") {
      setIsOpeningTransfer(true);
      router.push(transferRoute(orderId));
      return;
    }
    vnPay.open(orderId, (error) =>
      stop({
        type: "notPaid",
        reason: getApiErrorMessage(error, checkout.payPageFailed, apiErrors),
      })
    );
  };

  const completeWithoutPayment = (order: Order) => {
    enrollmentMutation.mutate(order, {
      onSuccess: (isEnrolled) => {
        toast.success(
          isEnrolled ? checkout.completed : checkout.completedLater
        );
        router.push(ROUTES.MY_LEARNING);
      },
    });
  };

  const continueWithOrder = (order: Order) => {
    if (order.totalPrice === 0) {
      completeWithoutPayment(order);
      return;
    }

    const shownTotal = getTotals(courses, coupon).total;
    if (order.totalPrice === shownTotal) {
      payOrder(order.id);
      return;
    }

    setTotalChange({
      orderId: order.id,
      shownTotal,
      newTotal: order.totalPrice,
      courses: courses.flatMap((course) => {
        const before = getFinalPrice(course, coupon);
        const detail = order.orderDetails.find(
          (item) => item.course.id === course.id
        );
        return detail && detail.finalPrice !== before
          ? [
              {
                id: course.id,
                title: course.title,
                before,
                now: detail.finalPrice,
              },
            ]
          : [];
      }),
    });
  };

  const placeOrder = () => {
    if (isLocked.current) {
      return;
    }
    isLocked.current = true;
    setNotice(null);
    createOrderMutation.mutate(
      {
        orderDetails: courses.map(({ id }) => ({ courseId: id })),
        ...(coupon && { couponCode: coupon.code }),
      },
      {
        onSuccess: (orderId) =>
          loadOrderMutation.mutate(orderId, {
            onSuccess: continueWithOrder,
            onError: () =>
              stop({ type: "notPaid", reason: checkout.orderNotLoaded }),
          }),
        onError: handleRefusal,
      }
    );
  };

  const isOpeningPayment = vnPay.isOpening || isOpeningTransfer;
  // Success counts as busy, because the next page needs a moment to open.
  const isCompleting =
    enrollmentMutation.isPending || enrollmentMutation.isSuccess;

  return {
    placeOrder,
    isBusy:
      createOrderMutation.isPending ||
      loadOrderMutation.isPending ||
      isCompleting ||
      isOpeningPayment,
    isCompleting,
    isOpeningPayment,
    notice,
    totalChange,
    confirmTotalChange: payOrder,
    declineTotalChange: () => stop({ type: "notPaid" }),
  };
}
