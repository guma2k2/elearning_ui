"use client";

import { useQuery } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type { PasswordPolicy } from "@/types/passwordPolicy";
import { PASSWORD_POLICY_QUERY_KEY } from "@/utils/constants";

export function usePasswordPolicyQuery() {
  return useQuery({
    queryKey: PASSWORD_POLICY_QUERY_KEY,
    queryFn: async () => {
      const response = await axiosClient.get<PasswordPolicy>(
        "/auth/password-policy"
      );
      return response.data;
    },
  });
}
