"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { saveAccountSettings } from "@/services/accountSettings";
import { authBffClient, axiosClient } from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import { useCodeSentStore } from "@/store/codeSentStore";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import type {
  AuthUser,
  LoginRequest,
  OutboundAuthRequest,
  RegisterRequest,
  UpdatePasswordRequest,
  VerifyRequest,
  VerifyType,
} from "@/types/auth";
import {
  ROUTES,
  getHomeRouteForRole,
  getSafeRedirectPath,
  type SocialProvider,
} from "@/utils/constants";
import { getBrowserTimeZone } from "@/utils/format";

/** Accounts have no time zone until one is saved, and then count as UTC. */
async function saveMissingTimeZone(user: AuthUser): Promise<void> {
  if (user.timezone !== null) return;
  try {
    await saveAccountSettings(user, { timezone: getBrowserTimeZone() });
  } catch {
    // The login itself succeeded, and the next one tries again.
  }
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
      void saveMissingTimeZone(user);
      const safeRedirect = getSafeRedirectPath(redirectTo);
      router.push(safeRedirect ?? getHomeRouteForRole(user.role));
      router.refresh();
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
      void saveMissingTimeZone(user);
      router.replace(getHomeRouteForRole(user.role));
      router.refresh();
    },
    onError: (error) => {
      // The sign-in page explains the code.
      const code = getApiErrorCode(error) ?? API_ERROR_CODES.INTERNAL_ERROR;
      router.replace(`${ROUTES.LOGIN}?error=${encodeURIComponent(code)}`);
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

const HIDDEN_ACCOUNT_CODES: readonly (string | undefined)[] = [
  API_ERROR_CODES.STUDENT_NOT_FOUND,
  API_ERROR_CODES.ACCOUNT_DISABLED,
];

/** "Forgot password" must not tell who has an account. */
export function isHiddenAccountError(error: unknown): boolean {
  return HIDDEN_ACCOUNT_CODES.includes(getApiErrorCode(error));
}

export function useSendCodeMutation(type: VerifyType) {
  const setCodeSent = useCodeSentStore((state) => state.setCodeSent);

  return useMutation({
    mutationFn: async (email: string) => {
      if (type === "register") {
        await axiosClient.post("/auth/resend", null, { params: { email } });
        return;
      }
      try {
        await axiosClient.post("/auth/forgotpassword", null, {
          params: { email },
        });
      } catch (error) {
        if (!isHiddenAccountError(error)) throw error;
      }
    },
    onSuccess: (_, email) => setCodeSent(email),
  });
}

/** For "forgot", the result is the token that allows a new password. */
export function useVerifyCodeMutation() {
  return useMutation({
    mutationFn: async (data: VerifyRequest) => {
      const response = await axiosClient.post<string>("/auth/verify", data);
      return response.data;
    },
  });
}

export function useResetPasswordMutation() {
  return useMutation({
    mutationFn: (data: UpdatePasswordRequest) =>
      axiosClient.put("/auth/password", data),
  });
}
