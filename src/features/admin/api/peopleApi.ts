"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useMessages } from "@/i18n/LanguageProvider";
import { axiosClient } from "@/services/axiosClient";
import type { AdminStudent, AdminUser, StaffPayload } from "@/types/admin";
import { getApiErrorMessage, type PageResponse } from "@/types/api";
import type { AuthUser } from "@/types/auth";
import { ROLES } from "@/utils/constants";

const PAGE_SIZE = 10;

/** Students and staff are stored separately, under these names. */
export type AccountArea = "students" | "users";

export type Person = AdminStudent | AdminUser;

export interface PeopleFilters {
  /** Finds only emails. */
  keyword: string;
  pageNum: number;
}

const peopleKey = (area: AccountArea) => ["admin", area] as const;

export function usePeopleQuery<TPerson extends Person>(
  area: AccountArea,
  { keyword, pageNum }: PeopleFilters
) {
  return useQuery({
    queryKey: [...peopleKey(area), pageNum, keyword],
    queryFn: async () => {
      const response = await axiosClient.get<PageResponse<TPerson>>(
        `/admin/${area}/paging`,
        {
          params: {
            pageNum,
            pageSize: PAGE_SIZE,
            keyword: keyword || undefined,
            role: area === "users" ? ROLES.INSTRUCTOR : undefined,
          },
        }
      );
      return response.data;
    },
    // Another admin can change an account at any time.
    staleTime: 0,
  });
}

/** For the errors of a row in one of the lists. */
export function useAccountErrorMessage() {
  const { apiErrors, teach } = useMessages();
  return (error: unknown) =>
    getApiErrorMessage(error, teach.tryLater, {
      ...apiErrors,
      // The usual text is about signing in.
      student_not_found: apiErrors.user_not_found,
    });
}

export function useDeactivateMutation(area: AccountArea, id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => axiosClient.put(`/admin/${area}/${id}/status/false`),
    // Also after an error, because someone else may have deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: peopleKey(area) });
    },
  });
}

export function useActivateMutation(area: AccountArea) {
  const queryClient = useQueryClient();
  const { admin } = useMessages();
  const getErrorMessage = useAccountErrorMessage();
  return useMutation({
    mutationFn: ({ id }: Person) =>
      axiosClient.put(`/admin/${area}/${id}/status/true`),
    onSuccess: (_response, { firstName, lastName }) => {
      toast.success(admin.people.activated(`${firstName} ${lastName}`));
    },
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: peopleKey(area) });
    },
  });
}

/** It also succeeds if the sign-in was not locked. */
export function useUnlockSignInMutation(area: AccountArea) {
  const queryClient = useQueryClient();
  const { admin } = useMessages();
  const getErrorMessage = useAccountErrorMessage();
  return useMutation({
    mutationFn: ({ id }: Person) =>
      axiosClient.delete(`/admin/${area}/${id}/login-lock`),
    onSuccess: (_response, { firstName, lastName }) => {
      toast.success(admin.people.unlocked(`${firstName} ${lastName}`));
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      // Someone else may have deleted the account.
      void queryClient.invalidateQueries({ queryKey: peopleKey(area) });
    },
  });
}

export function useRemoveTwoStepMutation(area: AccountArea, id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => axiosClient.delete(`/admin/${area}/${id}/mfa`),
    // Also after an error, because someone else may have removed it first.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: peopleKey(area) });
    },
  });
}

/** Without an id, a new account is created. */
export function useSaveStaffMutation(userId?: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: StaffPayload) => {
      if (!userId) {
        return axiosClient.post("/admin/users", {
          ...payload,
          role: ROLES.INSTRUCTOR,
          active: true,
        });
      }
      // The API needs the status. Another admin may have just changed it.
      const { data: current } = await axiosClient.get<
        Pick<AuthUser, "active">
      >(`/admin/users/${userId}`);
      return axiosClient.put(`/admin/users/${userId}`, {
        ...payload,
        active: current.active,
      });
    },
    // Also after an error, because someone else may have deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: peopleKey("users") });
    },
  });
}

export function useDeleteStaffMutation(userId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => axiosClient.delete(`/admin/users/${userId}`),
    // Also after an error, because someone else may have deleted it first.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: peopleKey("users") });
    },
  });
}
