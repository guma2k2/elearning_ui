"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useMessages } from "@/i18n/LanguageProvider";
import { axiosClient } from "@/services/axiosClient";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import type { Session } from "@/types/session";
import { SESSIONS_QUERY_KEY } from "@/utils/constants";

export function useSessionsQuery(enabled: boolean) {
  return useQuery({
    queryKey: SESSIONS_QUERY_KEY,
    queryFn: async () => {
      const response = await axiosClient.get<Session[]>("/sessions");
      return response.data;
    },
    enabled,
    // Loads the list again each time it is opened.
    staleTime: 0,
  });
}

export function useEndDeviceMutation() {
  const queryClient = useQueryClient();
  const { apiErrors, auth, devices } = useMessages();

  return useMutation({
    mutationFn: async (sessionId: string) => {
      try {
        await axiosClient.delete(`/sessions/${sessionId}`);
      } catch (error) {
        // Another tab or device was faster.
        if (getApiErrorCode(error) !== API_ERROR_CODES.SESSION_NOT_FOUND) {
          throw error;
        }
      }
    },
    onSuccess: () => {
      toast.success(devices.signedOut);
      return queryClient.invalidateQueries({ queryKey: SESSIONS_QUERY_KEY });
    },
    onError: (error) =>
      toast.error(getApiErrorMessage(error, auth.tryLater, apiErrors)),
  });
}

export function useEndOtherDevicesMutation() {
  const queryClient = useQueryClient();
  const { devices } = useMessages();

  return useMutation({
    mutationFn: () => axiosClient.delete("/sessions"),
    onSuccess: () => {
      toast.success(devices.allSignedOut);
      return queryClient.invalidateQueries({ queryKey: SESSIONS_QUERY_KEY });
    },
  });
}
