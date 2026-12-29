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
  PaymentRefund,
  PaymentReview,
  ReviewDecision,
  TransferDecision,
  UnmatchedTransfer,
} from "@/types/payment";

const PAGE_SIZE = 10;

const PAYMENTS_KEY = ["admin", "payments"] as const;

function paymentPageOptions<TItem>(
  list: "reviews" | "transactions" | "refunds",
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

export function useRefundsQuery(pageNum: number) {
  return useQuery(paymentPageOptions<PaymentRefund>("refunds", pageNum));
}

/** The API has no request for a number alone. */
export function usePaymentReviewCountQuery() {
  return useQuery(paymentPageOptions<PaymentReview>("reviews", 0, 1));
}

export function useUnmatchedTransferCountQuery() {
  return useQuery(paymentPageOptions<UnmatchedTransfer>("transactions", 0, 1));
}

export function useRefundCountQuery() {
  return useQuery(paymentPageOptions<PaymentRefund>("refunds", 0, 1));
}

/**
 * Tells whether a refund still waits. The API doesn't refuse to mark one twice,
 * so this is the only way to see that another admin was faster.
 */
export function useCheckRefundMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ paymentId }: PaymentRefund) => {
      // It can have moved to another page since the list was loaded.
      for (let pageNum = 0; ; pageNum++) {
        const { content, totalPages } = await queryClient.fetchQuery(
          paymentPageOptions<PaymentRefund>("refunds", pageNum)
        );
        if (content.some((refund) => refund.paymentId === paymentId)) {
          return true;
        }
        if (pageNum + 1 >= totalPages) return false;
      }
    },
  });
}

export function useMarkRefundedMutation(paymentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => axiosClient.put(`/admin/payments/${paymentId}/refunded`),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: PAYMENTS_KEY });
    },
  });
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
