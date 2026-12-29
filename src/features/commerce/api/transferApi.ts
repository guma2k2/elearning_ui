"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { refreshAfterPayment } from "@/features/commerce/api/commerceApi";
import { commerceKeys } from "@/features/commerce/api/commerceKeys";
import { axiosClient } from "@/services/axiosClient";
import type { OrderStatusResponse } from "@/types/order";
import type { TransferDetails } from "@/types/payment";
import { ORDER_STATUS } from "@/utils/constants";

const STATUS_POLL_MS = 3_000;

/** Asks again until the order is paid or can't be paid anymore. */
export function useOrderStatusQuery(orderId: string) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: commerceKeys.orderStatus(orderId),
    queryFn: async () => {
      const response = await axiosClient.get<OrderStatusResponse>(
        `/orders/${orderId}/status`
      );
      if (response.data.status !== ORDER_STATUS.PENDING) {
        refreshAfterPayment(queryClient);
      }
      return response.data;
    },
    refetchInterval: ({ state }) =>
      state.data?.status === ORDER_STATUS.PENDING ? STATUS_POLL_MS : false,
    refetchOnWindowFocus: true,
    staleTime: 0,
    // The next request comes anyway.
    retry: false,
  });
}

/** The API returns the same details for every call with the same order. */
export function useTransferQuery(orderId: string, enabled: boolean) {
  return useQuery({
    queryKey: commerceKeys.transfer(orderId),
    queryFn: async () => {
      const { data, headers } = await axiosClient.post<TransferDetails>(
        "/payments/sepay",
        { orderId }
      );
      // The clock of the device can be wrong, so the time ends by the server's.
      const clockOffset = Date.parse(String(headers.date)) - Date.now();
      return { ...data, endsAt: Date.parse(data.expiresAt) - clockOffset };
    },
    enabled,
    staleTime: Infinity,
    retry: false,
  });
}
