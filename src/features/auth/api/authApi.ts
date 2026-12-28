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
  ROLES,
  ROUTES,
  getHomeRouteForRole,
  getSafeRedirectPath,
  type SocialProvider,
} from "@/utils/constants";
import { getBrowserTimeZone, splitDate } from "@/utils/format";

/** Accounts have no time zone until one is saved, and then count as UTC. */
async function saveMissingTimeZone(user: AuthUser): Promise<void> {
  if (user.timezone !== null) return;
  const timezone = getBrowserTimeZone();
  try {
    const { data: updatedUser } =
      user.role === ROLES.STUDENT
        ? await axiosClient.put<AuthUser>("/students/profile", {
            id: user.id,
            timezone,
          })
        : await axiosClient.put<AuthUser>(`/admin/users/${user.id}`, {
            firstName: user.firstName,
            lastName: user.lastName,
            gender: user.gender,
            active: user.active,
            ...splitDate(user.dateOfBirth),
            timezone,
          });
    await authBffClient.put("/session", updatedUser);
    useAuthStore.getState().setUser(updatedUser);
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
      toast.success("Signed in successfully.");
      const safeRedirect = getSafeRedirectPath(redirectTo);
      router.push(safeRedirect ?? getHomeRouteForRole(user.role));
      router.refresh();
    },
    onError: (error, { email }) => {
      const isUnverified =
        getApiErrorCode(error) === API_ERROR_CODES.ACCOUNT_NOT_VERIFIED;
      toast.error(getApiErrorMessage(error, "Unable to sign in."), {
        ...(isUnverified && {
          action: {
            label: "Verify email",
            onClick: () =>
              router.push(`/verify/${encodeURIComponent(email)}/register`),
          },
        }),
      });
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
      void saveMissingTimeZone(user);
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
