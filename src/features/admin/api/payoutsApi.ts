"use client";

import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  type PageResponse,
} from "@/types/api";
import type { DuePayout, PaidPayout } from "@/types/payout";

const PAGE_SIZE = 10;

const PAYOUTS_KEY = ["admin", "payouts"] as const;

function duePageOptions(month: string, pageNum: number, pageSize = PAGE_SIZE) {
  return queryOptions({
    queryKey: [...PAYOUTS_KEY, "due", { month, pageNum, pageSize }],
    queryFn: async () => {
      const response = await axiosClient.get<PageResponse<DuePayout>>(
        "/admin/payouts/due",
        { params: { month, pageNum, pageSize } }
      );
      return response.data;
    },
    // Instructors change their account at any time, and other admins pay too.
    staleTime: 0,
  });
}

export function useDuePayoutsQuery(month: string, pageNum: number) {
  return useQuery(duePageOptions(month, pageNum));
}

/** The API has no request for a number alone. */
export function useDuePayoutCountQuery(month: string) {
  return useQuery(duePageOptions(month, 0, 1));
}

export function usePaidPayoutsQuery(pageNum: number) {
  return useQuery({
    queryKey: [...PAYOUTS_KEY, "paid", pageNum],
    queryFn: async () => {
      const response = await axiosClient.get<PageResponse<PaidPayout>>(
        "/admin/payouts",
        { params: { pageNum, pageSize: PAGE_SIZE } }
      );
      return response.data;
    },
    staleTime: 0,
  });
}

/** Undefined when nothing is left to pay. */
async function findDuePayout(
  queryClient: QueryClient,
  month: string,
  instructorId: number
): Promise<DuePayout | undefined> {
  // It can have moved to another page since the list was loaded.
  for (let pageNum = 0; ; pageNum++) {
    const { content, totalPages } = await queryClient.fetchQuery(
      duePageOptions(month, pageNum)
    );
    const found = content.find((due) => due.instructorId === instructorId);
    if (found || pageNum + 1 >= totalPages) return found;
  }
}

export function useFindDuePayoutMutation(month: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ instructorId }: DuePayout) =>
      (await findDuePayout(queryClient, month, instructorId)) ?? null,
  });
}

export function isSameAccount(a: DuePayout, b: DuePayout): boolean {
  return (
    a.account?.bankName === b.account?.bankName &&
    a.account?.accountNumber === b.account?.accountNumber &&
    a.account?.accountName === b.account?.accountName
  );
}

export type MarkPaidResult =
  | { status: "paid" | "nothingToPay" | "checkFailed" | "noAnswer" }
  | { status: "changed"; due: DuePayout };

/**
 * The API saves the account of this moment, not the one that the admin saw.
 * So both are compared first, and nothing is marked after a change.
 */
export function useMarkPaidMutation(month: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      seen,
      reference,
    }: {
      seen: DuePayout;
      reference: string;
    }): Promise<MarkPaidResult> => {
      const { instructorId, amount } = seen;

      let current: DuePayout | undefined;
      try {
        current = await findDuePayout(queryClient, month, instructorId);
      } catch {
        return { status: "checkFailed" };
      }
      if (!current) return { status: "nothingToPay" };
      if (current.amount !== amount || !isSameAccount(current, seen)) {
        return { status: "changed", due: current };
      }

      try {
        await axiosClient.post("/admin/payouts", {
          instructorId,
          month,
          amount,
          reference,
        });
        return { status: "paid" };
      } catch (error) {
        switch (getApiErrorCode(error)) {
          case API_ERROR_CODES.PAYOUT_NOTHING_TO_PAY:
            return { status: "nothingToPay" };
          case undefined:
          case API_ERROR_CODES.INTERNAL_ERROR:
            return { status: "noAnswer" };
          default:
            throw error;
        }
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: PAYOUTS_KEY });
    },
  });
}
