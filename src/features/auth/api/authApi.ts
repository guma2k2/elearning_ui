"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authBffClient, axiosClient } from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import { getApiErrorMessage } from "@/types/api";
import type {
  AuthUser,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  UpdatePasswordRequest,
  VerifyRequest,
} from "@/types/auth";
import {
  ROUTES,
  getHomeRouteForRole,
  getSafeRedirectPath,
} from "@/utils/constants";

function getLoginErrorMessage(error: unknown): string {
  const message = getApiErrorMessage(error, "Unable to sign in.");
  if (message === "User is disabled") {
    return "Your account has been disabled.";
  }
  return message;
}

export function useLoginMutation(redirectTo?: string) {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: async (data: LoginRequest) => {
      const response = await authBffClient.post<{ user: AuthUser }>(
        "/login",
        data
      );
      return response.data.user;
    },
    onSuccess: (user) => {
      setUser(user);
      toast.success("Signed in successfully.");
      const safeRedirect = getSafeRedirectPath(redirectTo);
      router.push(safeRedirect ?? getHomeRouteForRole(user.role));
      router.refresh();
    },
    onError: (error) => {
      toast.error(getLoginErrorMessage(error));
    },
  });
}

export function useOutboundAuthMutation() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: async (code: string) => {
      const response = await authBffClient.post<{ user: AuthUser }>(
        "/outbound",
        { code }
      );
      return response.data.user;
    },
    onSuccess: (user) => {
      setUser(user);
      toast.success("Signed in successfully.");
      router.push(getHomeRouteForRole(user.role));
      router.refresh();
    },
    onError: (error) => {
      toast.error(getLoginErrorMessage(error));
      router.push(ROUTES.LOGIN);
    },
  });
}

export function useLogoutMutation() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  return useMutation({
    mutationFn: () => authBffClient.post("/logout"),
    onSuccess: () => {
      clearAuth();
      queryClient.clear();
      toast.success("Signed out.");
      router.push(ROUTES.LOGIN);
      router.refresh();
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (data: RegisterRequest) =>
      axiosClient.post("/auth/register", data),
  });
}

export function useForgotPasswordMutation() {
  return useMutation({
    mutationFn: (data: ForgotPasswordRequest) =>
      axiosClient.post("/auth/forgotpassword", null, {
        params: { email: data.email },
      }),
  });
}

export function useVerifyEmailMutation() {
  return useMutation({
    mutationFn: async (data: VerifyRequest) => {
      const response = await axiosClient.post<string>("/auth/verify", data);
      return response.data;
    },
  });
}

export function useResendCodeMutation() {
  return useMutation({
    mutationFn: (email: string) =>
      axiosClient.post("/auth/resend", null, { params: { email } }),
  });
}

export function useUpdatePasswordMutation() {
  return useMutation({
    mutationFn: (data: UpdatePasswordRequest) =>
      axiosClient.put("/auth/password", data),
  });
}
