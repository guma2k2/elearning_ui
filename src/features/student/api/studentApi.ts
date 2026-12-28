"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useApplyProfileUpdate } from "@/hooks/useApplyProfileUpdate";
import {
  authBffClient,
  axiosClient,
  trackTokenChange,
} from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import { getApiErrorMessage } from "@/types/api";
import type { AuthUser, ChangePasswordRequest } from "@/types/auth";
import type { LearningCourseItem } from "@/types/cart";
import type {
  ChangeEmailRequest,
  StudentProfileUpdatePayload,
} from "@/types/student";
import { MY_LEARNING_QUERY_KEY } from "@/utils/constants";
import { uploadMediaFile } from "@/utils/media";

export function useMyLearningQuery() {
  return useQuery({
    queryKey: MY_LEARNING_QUERY_KEY,
    queryFn: async () => {
      const response = await axiosClient.get<LearningCourseItem[]>(
        "/learning-course/student"
      );
      return response.data;
    },
    refetchOnMount: "always",
  });
}

export interface SaveReviewInput {
  reviewId?: number;
  courseId: number;
  content: string;
  ratingStar: number;
}

export function useSaveReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      reviewId,
      courseId,
      content,
      ratingStar,
    }: SaveReviewInput) => {
      if (reviewId !== undefined) {
        await axiosClient.put(`/reviews/${reviewId}`, { content, ratingStar });
      } else {
        await axiosClient.post("/reviews", {
          courseId,
          content,
          ratingStar,
        });
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MY_LEARNING_QUERY_KEY });
      toast.success("Review saved.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to save review."));
    },
  });
}

export function useResubmitReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reviewId: number) =>
      axiosClient.put(`/admin/reviews/${reviewId}/status`, {
        status: "UNDER_REVIEW",
        reason: "",
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MY_LEARNING_QUERY_KEY });
      toast.success("Review submitted for approval.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to submit review."));
    },
  });
}

export interface UpdateProfileInput {
  payload: Omit<StudentProfileUpdatePayload, "photo">;
  avatarFile?: File | null;
}

export function useUpdateProfileMutation() {
  const applyProfileUpdate = useApplyProfileUpdate();

  return useMutation({
    mutationFn: async ({ payload, avatarFile }: UpdateProfileInput) => {
      const photo = avatarFile ? await uploadMediaFile(avatarFile, "IMAGE") : "";
      const response = await axiosClient.put<AuthUser>("/students/profile", {
        ...payload,
        photo,
      });
      await applyProfileUpdate(response.data);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to update profile."));
    },
  });
}

export function useChangePasswordMutation() {
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: (data: ChangePasswordRequest) =>
      trackTokenChange(
        authBffClient.put<{ user: AuthUser }>("/password", data)
      ),
    onSuccess: ({ data }) => {
      setUser(data.user);
      toast.success("Password changed.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to change password."));
    },
  });
}

export function useRequestEmailChangeMutation() {
  return useMutation({
    mutationFn: (newEmail: string) =>
      axiosClient.post("/students/email/change-request", { newEmail }),
    onSuccess: () => {
      toast.success("We sent a code to both email addresses.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to send the codes."));
    },
  });
}

export function useChangeEmailMutation() {
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: (data: ChangeEmailRequest) =>
      trackTokenChange(authBffClient.put<{ user: AuthUser }>("/email", data)),
    onSuccess: ({ data }) => {
      setUser(data.user);
      toast.success("Email changed.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to change email."));
    },
  });
}
