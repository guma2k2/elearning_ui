"use client";

import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  EMPTY_SEARCH,
  ORDER_VIEW_STATUSES,
  type OrderFilters,
} from "@/features/admin/orderFilters";
import { useDateFormat } from "@/hooks/useDateFormat";
import { axiosClient } from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import type { AdminOrder } from "@/types/admin";
import type { PageResponse } from "@/types/api";
import { ORDER_STATUS } from "@/utils/constants";
import { getBrowserTimeZone } from "@/utils/format";

const PAGE_SIZE = 10;

const ORDERS_KEY = ["admin", "orders"] as const;

function ordersQueryOptions(
  { view, orderId, from, to, pageNum }: OrderFilters,
  timeZone: string
) {
  const params = {
    pageNum,
    pageSize: PAGE_SIZE,
    orderId: orderId || undefined,
    status: ORDER_VIEW_STATUSES[view],
    from: from ? `${from}T00:00:00` : undefined,
    to: to ? `${to}T23:59:59` : undefined,
    timezone: timeZone,
  };

  return queryOptions({
    queryKey: [...ORDERS_KEY, params],
    queryFn: async () => {
      const response = await axiosClient.get<PageResponse<AdminOrder>>(
        "/admin/orders/paging",
        { params }
      );
      return response.data;
    },
    // Payments change the orders at any time.
    staleTime: 0,
  });
}

export function useOrdersQuery(filters: OrderFilters) {
  // The days are those of the times in the list.
  const { timeZone = getBrowserTimeZone() } = useDateFormat();
  const isHydrated = useAuthStore((state) => state.isHydrated);

  return useQuery({
    ...ordersQueryOptions(filters, timeZone),
    // The time zone of the account is not known before.
    enabled: isHydrated,
  });
}

/** Finds one order by its full ID. There is no request for a single order. */
export function useFindOrderMutation() {
  const queryClient = useQueryClient();
  const { timeZone = getBrowserTimeZone() } = useDateFormat();

  return useMutation({
    mutationFn: async (orderId: string): Promise<AdminOrder | undefined> => {
      const { content } = await queryClient.fetchQuery(
        ordersQueryOptions(
          { ...EMPTY_SEARCH, view: "all", orderId, pageNum: 0 },
          timeZone
        )
      );
      return content[0];
    },
  });
}

export function useCancelOrderMutation(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) =>
      axiosClient.put(`/admin/orders/${orderId}/status`, {
        status: ORDER_STATUS.FAILURE,
        reason,
      }),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
    },
  });
}
