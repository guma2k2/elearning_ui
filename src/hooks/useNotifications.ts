"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type { PageResponse } from "@/types/api";
import { NOTIFICATIONS_QUERY_KEY } from "@/utils/constants";
import { notificationSchema, type Notification } from "@/utils/notificationSchema";

const PAGE_SIZE = 20;

export function useUnreadCountQuery() {
  return useQuery({
    queryKey: [...NOTIFICATIONS_QUERY_KEY, "unread-count"],
    queryFn: async () => {
      const response = await axiosClient.get<{ count: number }>(
        "/notifications/unread-count"
      );
      return response.data.count;
    },
  });
}

export function useNotificationsQuery() {
  return useInfiniteQuery({
    queryKey: [...NOTIFICATIONS_QUERY_KEY, "list"],
    initialPageParam: 0,
    queryFn: async ({ pageParam }): Promise<PageResponse<Notification>> => {
      const response = await axiosClient.get<PageResponse<unknown>>(
        "/notifications",
        { params: { pageNum: pageParam, pageSize: PAGE_SIZE } }
      );
      return {
        ...response.data,
        content: response.data.content.flatMap((item) => {
          const result = notificationSchema.safeParse(item);
          return result.success ? [result.data] : [];
        }),
      };
    },
    getNextPageParam: (lastPage) =>
      lastPage.pageNumber + 1 < lastPage.totalPages
        ? lastPage.pageNumber + 1
        : undefined,
    // Each opening of the menu starts with the newest ones again.
    gcTime: 0,
  });
}

/** Says nothing after an error: the notification just stays unread. */
export function useMarkReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => axiosClient.put(`/notifications/${id}/read`),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY }),
  });
}

export function useMarkAllReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => axiosClient.put("/notifications/read"),
    // Stays pending until the menu shows them as read.
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY }),
  });
}
