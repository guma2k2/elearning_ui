"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Language } from "@/i18n/language";
import { useMessages } from "@/i18n/LanguageProvider";
import { saveAccountSettings } from "@/services/accountSettings";
import { authBffClient } from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import { getApiErrorMessage } from "@/types/api";

export function useChangeLanguageMutation() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const messages = useMessages();

  return useMutation({
    mutationFn: async (language: Language) => {
      if (user) {
        await saveAccountSettings(user, { language });
      } else {
        await authBffClient.put("/language", { language });
      }
    },
    // The server renders the page in the new language. What was typed stays.
    onSuccess: () => router.refresh(),
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          messages.language.saveFailed,
          messages.apiErrors
        )
      );
    },
  });
}
