"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { authBffClient } from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import { ROUTES } from "@/utils/constants";

let ending: Promise<void> | null = null;

/**
 * Clears a session that the API has ended and opens the login page.
 * A certificate stays open, because everyone can see it without signing in.
 */
export function useEndSession() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  return useCallback((): Promise<void> => {
    // Several requests can find out at the same time that the session is over.
    ending ??= (async () => {
      const { pathname, search } = window.location;
      clearAuth();
      queryClient.clear();
      // The cookie would send the user away from the login page. If this fails, the
      // cookie stays, and the next request that the API refuses tries again.
      await authBffClient.post("/logout").catch(() => undefined);
      ending = null;
      if (!pathname.startsWith(`${ROUTES.CERTIFICATES}/`)) {
        router.push(
          `${ROUTES.LOGIN}?redirect=${encodeURIComponent(`${pathname}${search}`)}`
        );
      }
      router.refresh();
    })();
    return ending;
  }, [clearAuth, queryClient, router]);
}
