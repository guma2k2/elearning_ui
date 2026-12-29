"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { saveAccountSettings } from "@/services/accountSettings";
import type { AuthUser } from "@/types/auth";
import type { PlaceFormValues } from "@/utils/settingsSchemas";

export function useSavePlaceMutation(user: AuthUser) {
  const router = useRouter();

  return useMutation({
    mutationFn: (place: PlaceFormValues) => saveAccountSettings(user, place),
    // The server renders the page in the new language. What was typed stays.
    onSuccess: () => router.refresh(),
  });
}
