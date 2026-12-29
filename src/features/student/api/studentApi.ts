"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { PlaceFormValues } from "@/features/student/schemas/studentSchemas";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  applyUpdatedUser,
  saveAccountSettings,
} from "@/services/accountSettings";
import {
  authBffClient,
  axiosClient,
  trackTokenChange,
} from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import type { AuthUser, ChangePasswordRequest } from "@/types/auth";
import type { LearningCourseItem } from "@/types/cart";
import type { OwnReview } from "@/types/review";
import type {
  ChangeEmailRequest,
  StudentProfileUpdatePayload,
} from "@/types/student";
import { MY_LEARNING_QUERY_KEY } from "@/utils/constants";
import { uploadImage } from "@/utils/media";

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

/** The review was saved, but the request to check it again failed. */
export class ReviewNotSentError extends Error {}

interface SendReviewInput {
  courseId: number;
  review: OwnReview | null;
  content: string;
  ratingStar: number;
}

export function useSendReviewMutation() {
  const queryClient = useQueryClient();
  const { review: texts } = useMessages();

  return useMutation({
    mutationFn: async ({
      courseId,
      review,
      content,
      ratingStar,
    }: SendReviewInput) => {
      if (review === null) {
        await axiosClient.post("/reviews", { courseId, content, ratingStar });
        return;
      }
      await axiosClient.put(`/reviews/${review.id}`, { content, ratingStar });
      // The API only sends the other reviews to be checked by itself.
      if (review.status === "UNPUBLISHED") {
        try {
          await axiosClient.put(`/admin/reviews/${review.id}/status`, {
            status: "UNDER_REVIEW",
            reason: "",
          });
        } catch (cause) {
          throw new ReviewNotSentError(undefined, { cause });
        }
      }
    },
    onSuccess: () => toast.success(texts.sent),
    // Also after an error: another tab may have written a review.
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: MY_LEARNING_QUERY_KEY }),
  });
}

interface UpdateProfileInput {
  payload: Omit<StudentProfileUpdatePayload, "photo">;
  photoFile: File | null;
}

export function useUpdateProfileMutation() {
  return useMutation({
    mutationFn: async ({ payload, photoFile }: UpdateProfileInput) => {
      const photo = photoFile ? await uploadImage(photoFile) : "";
      const { data: user } = await axiosClient.put<AuthUser>(
        "/students/profile",
        { ...payload, photo }
      );
      await applyUpdatedUser(user);
    },
  });
}

export function useSavePlaceMutation(user: AuthUser) {
  const router = useRouter();

  return useMutation({
    mutationFn: (place: PlaceFormValues) => saveAccountSettings(user, place),
    // The server renders the page in the new language. What was typed stays.
    onSuccess: () => router.refresh(),
  });
}

export function useChangePasswordMutation() {
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: (data: ChangePasswordRequest) =>
      trackTokenChange(
        authBffClient.put<{ user: AuthUser }>("/password", data)
      ),
    onSuccess: ({ data }) => setUser(data.user),
  });
}

export function useRequestEmailChangeMutation() {
  return useMutation({
    mutationFn: (newEmail: string) =>
      axiosClient.post("/students/email/change-request", { newEmail }),
  });
}

export function useChangeEmailMutation() {
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: (data: ChangeEmailRequest) =>
      trackTokenChange(authBffClient.put<{ user: AuthUser }>("/email", data)),
    onSuccess: ({ data }) => setUser(data.user),
  });
}
