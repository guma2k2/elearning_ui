"use client";

import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type { PageResponse } from "@/types/api";
import type {
  PaymentReview,
  ReviewDecision,
  TransferDecision,
  UnmatchedTransfer,
} from "@/types/payment";

const PAGE_SIZE = 10;

const PAYMENTS_KEY = ["admin", "payments"] as const;

function paymentPageOptions<TItem>(
  list: "reviews" | "transactions",
  pageNum: number,
  pageSize = PAGE_SIZE
) {
  return queryOptions({
    queryKey: [...PAYMENTS_KEY, list, { pageNum, pageSize }],
    queryFn: async () => {
      const response = await axiosClient.get<PageResponse<TItem>>(
        `/admin/payments/${list}`,
        { params: { pageNum, pageSize } }
      );
      return response.data;
    },
    // Money arrives at any time, and other admins handle it too.
    staleTime: 0,
  });
}

export function usePaymentReviewsQuery(pageNum: number) {
  return useQuery(paymentPageOptions<PaymentReview>("reviews", pageNum));
}

export function useUnmatchedTransfersQuery(pageNum: number) {
  return useQuery(
    paymentPageOptions<UnmatchedTransfer>("transactions", pageNum)
  );
}

/** The API has no request for a number alone. */
export function usePaymentReviewCountQuery() {
  return useQuery(paymentPageOptions<PaymentReview>("reviews", 0, 1));
}

export function useUnmatchedTransferCountQuery() {
  return useQuery(paymentPageOptions<UnmatchedTransfer>("transactions", 0, 1));
}

export function useDecideReviewMutation(paymentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (decision: ReviewDecision) =>
      axiosClient.put(`/admin/payments/${paymentId}/review`, { decision }),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: PAYMENTS_KEY });
    },
  });
}

/** A transfer with a wrong amount moves to the reviews, so both lists change. */
export function useDecideTransferMutation(transferId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (decision: TransferDecision) =>
      axiosClient.put(`/admin/payments/transactions/${transferId}`, decision),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: PAYMENTS_KEY });
    },
  });
}
