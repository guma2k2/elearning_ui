"use client";

import { toast } from "sonner";
import { authBffClient } from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import type { AuthUser } from "@/types/auth";

export function useApplyProfileUpdate() {
  const setUser = useAuthStore((state) => state.setUser);

  return async (updatedUser: AuthUser) => {
    await authBffClient.put("/session", updatedUser);
    setUser(updatedUser);
    toast.success("Profile updated.");
  };
}
