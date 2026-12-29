"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type { AdminCoupon, CouponPost } from "@/types/admin";
import type { PageResponse } from "@/types/api";
import { toDateTimeLocal } from "@/utils/format";

const PAGE_SIZE = 10;

const COUPONS_KEY = ["admin", "coupons"] as const;

export function useCouponsQuery(pageNum: number) {
  return useQuery({
    queryKey: [...COUPONS_KEY, pageNum],
    queryFn: async () => {
      const response = await axiosClient.get<PageResponse<AdminCoupon>>(
        "/admin/coupons/paging",
        { params: { pageNum, pageSize: PAGE_SIZE } }
      );
      return response.data;
    },
    // Orders change how often a coupon was used at any time.
    staleTime: 0,
  });
}

/** Without an id, a new coupon is created. */
export function useSaveCouponMutation(couponId?: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CouponPost) =>
      couponId
        ? axiosClient.put(`/admin/coupons/${couponId}`, payload)
        : axiosClient.post("/admin/coupons", payload),
    // Also after an error, because someone else may have deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: COUPONS_KEY });
    },
  });
}

export type CouponAction = "end" | "delete";

function sendCouponAction(coupon: AdminCoupon, action: CouponAction) {
  const url = `/admin/coupons/${coupon.id}`;
  if (action === "delete") return axiosClient.delete(url);

  const timezone = "UTC";
  const payload: CouponPost = {
    code: coupon.code,
    discountPercent: coupon.discountPercent,
    maxUses: coupon.maxUses,
    startTime: toDateTimeLocal(coupon.startTime, timezone),
    endTime: toDateTimeLocal(new Date().toISOString(), timezone),
    timezone,
  };
  return axiosClient.put(url, payload);
}

export function useCouponActionMutation(
  coupon: AdminCoupon,
  action: CouponAction
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => sendCouponAction(coupon, action),
    // Also after an error, because someone may have used or deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: COUPONS_KEY });
    },
  });
}
