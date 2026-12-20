"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authBffClient, axiosClient } from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import { getApiErrorMessage } from "@/types/api";
import type { AuthUser } from "@/types/auth";
import type { LearningCourseItem } from "@/types/cart";
import type { StudentProfileUpdatePayload } from "@/types/student";
import { MY_LEARNING_QUERY_KEY } from "@/utils/constants";

export function useMyLearningQuery() {
  return useQuery({
    queryKey: MY_LEARNING_QUERY_KEY,
    queryFn: async () => {
      const response = await axiosClient.get<LearningCourseItem[]>(
        "/learning-course/student"
      );
      return response.data;
    },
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
        await axiosClient.put(`/reviews/${reviewId}`, {
          courseId,
          content,
          ratingStar,
        });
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
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: async ({ payload, avatarFile }: UpdateProfileInput) => {
      let photo = "";
      if (avatarFile) {
        const formData = new FormData();
        formData.append("file", avatarFile);
        formData.append("type", "image");
        const uploadResponse = await axiosClient.post<{ url: string }>(
          "/medias",
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        photo = uploadResponse.data.url;
      }

      const response = await axiosClient.put<AuthUser>("/students/profile", {
        ...payload,
        photo,
      });
      const updatedUser = response.data;
      await authBffClient.put("/session", updatedUser);
      return updatedUser;
    },
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      toast.success("Profile updated successfully.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to update profile."));
    },
  });
}
