"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useEndSession } from "@/hooks/useEndSession";
import { useMessages } from "@/i18n/LanguageProvider";
import { applyUpdatedUser } from "@/services/accountSettings";
import { axiosClient } from "@/services/axiosClient";
import type { ChangeOwnEmailRequest } from "@/types/admin";
import type {
  AuthUser,
  ChangePasswordRequest,
  ProfileUpdate,
} from "@/types/auth";
import { uploadImage } from "@/utils/media";

export function useUpdateProfileMutation(user: AuthUser) {
  return useMutation({
    mutationFn: async ({ photoFile, ...profile }: ProfileUpdate) => {
      const photo = photoFile ? await uploadImage(photoFile) : "";
      const { data: updatedUser } = await axiosClient.put<AuthUser>(
        `/admin/users/${user.id}`,
        { ...profile, active: user.active, photo }
      );
      await applyUpdatedUser(updatedUser);
    },
  });
}

export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: (data: ChangePasswordRequest) =>
      axiosClient.put("/admin/users/password", data),
  });
}

export function useChangeEmailMutation() {
  const endSession = useEndSession();
  const { settings } = useMessages();

  return useMutation({
    mutationFn: (data: ChangeOwnEmailRequest) =>
      axiosClient.put("/admin/users/email", data),
    onSuccess: () => {
      toast.success(settings.signInWithNewEmail);
      return endSession();
    },
  });
}
