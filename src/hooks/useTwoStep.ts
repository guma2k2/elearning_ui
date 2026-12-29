"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMessages } from "@/i18n/LanguageProvider";
import { axiosClient } from "@/services/axiosClient";
import { API_ERROR_CODES, getApiErrorMessage } from "@/types/api";
import type {
  TurnOffTwoStepRequest,
  TwoStepSetup,
  TwoStepStatus,
} from "@/types/twoStep";
import { SESSIONS_QUERY_KEY, TWO_STEP_QUERY_KEY } from "@/utils/constants";

export function useTwoStepQuery(enabled: boolean) {
  return useQuery({
    queryKey: TWO_STEP_QUERY_KEY,
    queryFn: async () => {
      const response = await axiosClient.get<TwoStepStatus>("/mfa/totp");
      return response.data;
    },
    enabled,
  });
}

export function useStartTwoStepMutation() {
  return useMutation({
    mutationFn: async (currentPassword: string) => {
      const response = await axiosClient.post<TwoStepSetup>(
        "/mfa/totp/setup",
        { currentPassword }
      );
      return response.data;
    },
    // The secret must not stay in the cache after the form is closed.
    gcTime: 0,
  });
}

export function useConfirmTwoStepMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (code: string) =>
      axiosClient.post("/mfa/totp/confirm", { code }),
    onSuccess: () => {
      queryClient.setQueryData<TwoStepStatus>(TWO_STEP_QUERY_KEY, {
        enabled: true,
      });
      // The API has signed out all other devices.
      void queryClient.invalidateQueries({ queryKey: SESSIONS_QUERY_KEY });
    },
  });
}

export function useTurnOffTwoStepMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TurnOffTwoStepRequest) =>
      axiosClient.post("/mfa/totp/disable", data),
    onSuccess: () =>
      queryClient.setQueryData<TwoStepStatus>(TWO_STEP_QUERY_KEY, {
        enabled: false,
      }),
    // The variables contain the password.
    gcTime: 0,
  });
}

export function useTwoStepErrorText() {
  const { apiErrors, auth, twoStep } = useMessages();

  return (error: unknown) =>
    getApiErrorMessage(error, auth.tryLater, {
      ...apiErrors,
      [API_ERROR_CODES.TOO_MANY_REQUESTS]: twoStep.tooManyTries,
    });
}
