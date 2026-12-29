"use client";

import { useEffect } from "react";
import { useVnPayUrlMutation } from "@/features/commerce/api/commerceApi";

/** Sends the student to the payment page of VNPay. */
export function useOpenVnPay() {
  const { mutate, reset, isPending, isSuccess } = useVnPayUrlMutation();

  // The browser can restore this page as it was left when the student comes back from VNPay.
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) reset();
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [reset]);

  const open = (orderId: string, onError: (error: Error) => void) =>
    mutate(
      { orderId },
      {
        onSuccess: (paymentUrl) => window.location.assign(paymentUrl),
        onError,
      }
    );

  // Success counts too, because the browser needs a moment to open the next page.
  return { open, isOpening: isPending || isSuccess };
}
