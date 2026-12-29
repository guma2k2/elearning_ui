"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useCouponQuery } from "@/features/commerce/api/commerceApi";
import { commerceKeys } from "@/features/commerce/api/commerceKeys";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { Coupon } from "@/types/cart";

/** The coupon is in the address, so reloading and the back button keep it. */
export function useAddressCoupon() {
  const pathname = usePathname();
  const code = useSearchParams().get("couponCode") || undefined;
  const queryClient = useQueryClient();
  const messages = useMessages();
  const couponQuery = useCouponQuery(code);

  const setCoupon = (coupon: Coupon | null) => {
    if (coupon) {
      queryClient.setQueryData(commerceKeys.coupon(coupon.code), coupon);
    }
    const query = coupon
      ? `?${new URLSearchParams({ couponCode: coupon.code }).toString()}`
      : "";
    // The router would load the page again and lose what it shows.
    window.history.replaceState(null, "", `${pathname}${query}`);
  };

  return {
    code,
    // A refused coupon can still have data from an earlier check.
    coupon: couponQuery.isError ? undefined : couponQuery.data,
    refused:
      code && couponQuery.isError
        ? {
            code,
            reason: getApiErrorMessage(
              couponQuery.error,
              messages.coupon.failed,
              messages.apiErrors
            ),
          }
        : undefined,
    isLoading: couponQuery.isLoading,
    setCoupon,
  };
}
