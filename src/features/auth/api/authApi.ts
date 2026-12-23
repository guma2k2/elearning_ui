"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authBffClient, axiosClient } from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import type {
  AuthUser,
  ForgotPasswordRequest,
  LoginRequest,
  OutboundAuthRequest,
  RegisterRequest,
  UpdatePasswordRequest,
  VerifyRequest,
} from "@/types/auth";
import {
  ROUTES,
  getHomeRouteForRole,
  getSafeRedirectPath,
  type SocialProvider,
} from "@/utils/constants";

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
    onError: (error, { email }) => {
      // The backend has no specific code for unverified or disabled accounts.
      if (getApiErrorCode(error) === API_ERROR_CODES.INTERNAL_ERROR) {
        toast.error(
          "Unable to sign in. Your account may be unverified or disabled.",
          {
            action: {
              label: "Verify email",
              onClick: () =>
                router.push(`/verify/${encodeURIComponent(email)}/register`),
            },
          }
        );
        return;
      }
      toast.error(getApiErrorMessage(error, "Unable to sign in."));
    },
  });
}

export function useSocialLoginMutation() {
  return useMutation({
    mutationFn: async (provider: SocialProvider) => {
      const response = await authBffClient.get<string>(
        `/social-login/${provider}`
      );
      return response.data;
    },
    onSuccess: (providerUrl) => {
      window.location.assign(providerUrl);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to start social sign in."));
    },
  });
}

export function useOutboundAuthMutation() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: async (data: OutboundAuthRequest) => {
      const response = await authBffClient.post<{ user: AuthUser }>(
        "/outbound",
        data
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
      toast.error(getApiErrorMessage(error, "Unable to sign in."));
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
