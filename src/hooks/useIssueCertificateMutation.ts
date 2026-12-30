"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { axiosClient } from "@/services/axiosClient";
import type { Certificate } from "@/utils/certificateSchema";
import { MY_LEARNING_QUERY_KEY, certificateRoute } from "@/utils/constants";

/** Opens the certificate afterwards. The API returns the same one when it is asked again. */
export function useIssueCertificateMutation() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async (courseId: number) => {
      const response = await axiosClient.post<Certificate>("/certificates", {
        courseId,
      });
      return response.data;
    },
    onSuccess: ({ code }) => {
      void queryClient.invalidateQueries({ queryKey: MY_LEARNING_QUERY_KEY });
      router.push(certificateRoute(code));
    },
  });
}
