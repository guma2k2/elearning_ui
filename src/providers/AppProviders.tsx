"use client";

import { useEffect, useState, type ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Toaster } from "sonner";
import { useEndSession } from "@/hooks/useEndSession";
import { createQueryClient } from "@/lib/queryClient";
import {
  authBffClient,
  registerUnauthorizedHandler,
} from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import type { SessionResponse } from "@/types/auth";

interface AppProvidersProps {
  children: ReactNode;
}

/** Loads the session once, and ends it when the API no longer accepts it. */
function SessionSync() {
  const endSession = useEndSession();
  const setUser = useAuthStore((state) => state.setUser);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const setHydrated = useAuthStore((state) => state.setHydrated);

  useEffect(() => {
    let active = true;
    authBffClient
      .get<SessionResponse>("/session")
      .then((res) => {
        if (!active) return;
        if (res.data.authenticated && res.data.user) {
          setUser(res.data.user);
        } else {
          clearAuth();
        }
      })
      .catch(() => {
        if (active) clearAuth();
      })
      .finally(() => {
        if (active) setHydrated(true);
      });

    return () => {
      active = false;
    };
  }, [setUser, clearAuth, setHydrated]);

  useEffect(() => {
    return registerUnauthorizedHandler(() => void endSession());
  }, [endSession]);

  return null;
}

export function AppProviders({ children }: AppProvidersProps) {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <SessionSync />
      {children}
      <Toaster richColors position="top-right" />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
