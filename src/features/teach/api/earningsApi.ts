"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type { PageResponse } from "@/types/api";
import type {
  BankAccount,
  Earning,
  Payout,
  PayoutBalance,
} from "@/types/payout";

const PAGE_SIZE = 10;

const EARNINGS_KEY = ["teach", "earnings"] as const;
const BANK_ACCOUNT_KEY = [...EARNINGS_KEY, "account"] as const;

export function useBalanceQuery() {
  return useQuery({
    queryKey: [...EARNINGS_KEY, "balance"],
    queryFn: async () => {
      const response = await axiosClient.get<PayoutBalance>("/payouts/balance");
      return response.data;
    },
  });
}

/** Null until an account is saved. */
export function useBankAccountQuery() {
  return useQuery({
    queryKey: BANK_ACCOUNT_KEY,
    queryFn: async () => {
      const response = await axiosClient.get<BankAccount | null>(
        "/payouts/account"
      );
      return response.data;
    },
  });
}

export function useSaveBankAccountMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (account: BankAccount & { currentPassword: string }) => {
      const response = await axiosClient.put<BankAccount>(
        "/payouts/account",
        account
      );
      return response.data;
    },
    onSuccess: (saved) => queryClient.setQueryData(BANK_ACCOUNT_KEY, saved),
  });
}

function useEarningsPageQuery<TItem>(path: string, pageNum: number) {
  return useQuery({
    queryKey: [...EARNINGS_KEY, path, pageNum],
    queryFn: async () => {
      const response = await axiosClient.get<PageResponse<TItem>>(path, {
        params: { pageNum, pageSize: PAGE_SIZE },
      });
      return response.data;
    },
  });
}

export function useEarningsQuery(pageNum: number) {
  return useEarningsPageQuery<Earning>("/payouts/earnings", pageNum);
}

export function usePayoutsQuery(pageNum: number) {
  return useEarningsPageQuery<Payout>("/payouts", pageNum);
}
