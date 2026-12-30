"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import type { Certificate } from "@/utils/certificateSchema";

const certificateKey = (code: string | null) =>
  ["admin", "certificates", code] as const;

/** Null when no certificate has the code. */
export function useCertificateQuery(code: string | null) {
  return useQuery({
    queryKey: certificateKey(code),
    queryFn: async () => {
      try {
        const response = await axiosClient.get<Certificate>(
          `/certificates/${code}`,
        );
        return response.data;
      } catch (error) {
        if (getApiErrorCode(error) === API_ERROR_CODES.CERTIFICATE_NOT_FOUND) {
          return null;
        }
        throw error;
      }
    },
    enabled: code !== null,
    // Another admin can revoke it at any time.
    staleTime: 0,
  });
}

export function useRevokeCertificateMutation(certificate: Certificate) {
  const queryClient = useQueryClient();
  const { code } = certificate;

  return useMutation({
    mutationFn: async (reason: string) => {
      await axiosClient.put(`/admin/certificates/${code}/revoke`, { reason });
    },
    onSuccess: () => {
      queryClient.setQueryData<Certificate>(certificateKey(code), {
        ...certificate,
        revoked: true,
      });
    },
    // It can be revoked even without an answer.
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: certificateKey(code) });
    },
  });
}
