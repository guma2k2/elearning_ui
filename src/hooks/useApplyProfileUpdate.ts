"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authBffClient } from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import type { AuthUser } from "@/types/auth";
import { ROUTES } from "@/utils/constants";

export function useApplyProfileUpdate() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const currentEmail = useAuthStore((state) => state.user?.email);
  const setUser = useAuthStore((state) => state.setUser);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  return async (updatedUser: AuthUser) => {
    // Tokens are tied to the email, so the current one is now invalid.
    if (updatedUser.email !== currentEmail) {
      await authBffClient.post("/logout");
      clearAuth();
      queryClient.clear();
      toast.success("Profile updated. Please sign in with your new email.");
      router.push(ROUTES.LOGIN);
      router.refresh();
      return;
    }
    await authBffClient.put("/session", updatedUser);
    setUser(updatedUser);
    toast.success("Profile updated.");
  };
}
