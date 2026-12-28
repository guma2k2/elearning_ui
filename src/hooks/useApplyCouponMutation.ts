"use client";

import { useMutation } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type { Coupon } from "@/types/cart";

export function useApplyCouponMutation() {
  return useMutation({
    mutationFn: async (code: string) => {
      const response = await axiosClient.get<Coupon>(
        `/coupons/code/${encodeURIComponent(code)}`
      );
      return response.data;
    },
  });
}
