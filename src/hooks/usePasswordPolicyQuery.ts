"use client";

import { useQuery } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type { PasswordPolicy } from "@/types/passwordPolicy";

export function usePasswordPolicyQuery() {
  return useQuery({
    queryKey: ["password-policy"],
    queryFn: async () => {
      const response = await axiosClient.get<PasswordPolicy>(
        "/auth/password-policy"
      );
      return response.data;
    },
  });
}
