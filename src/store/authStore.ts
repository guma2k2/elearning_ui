import { create } from "zustand";
import type { AuthUser } from "@/types/auth";
import { ROLES } from "@/utils/constants";

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  setUser: (user: AuthUser) => void;
  clearAuth: () => void;
  setHydrated: (hydrated: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isHydrated: false,
  setUser: (user) => set({ user, isAuthenticated: true }),
  clearAuth: () => set({ user: null, isAuthenticated: false }),
  setHydrated: (isHydrated) => set({ isHydrated }),
}));

export function useIsStudent(): boolean {
  return useAuthStore((state) => state.user?.role === ROLES.STUDENT);
}
