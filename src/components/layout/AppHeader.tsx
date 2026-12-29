"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { authBffClient, axiosClient } from "@/services/axiosClient";
import { useAuthStore, useIsStudent } from "@/store/authStore";
import type { CartItem } from "@/types/cart";
import { CART_QUERY_KEY, ROUTES, isAdminRole } from "@/utils/constants";

/** Loads what the header shows: the account and the cart. */
export function AppHeader() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isStudent = useIsStudent();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const { data: cartItems } = useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: async () => {
      const response = await axiosClient.get<CartItem[]>("/carts");
      return response.data;
    },
    enabled: isStudent,
  });

  const logoutMutation = useMutation({
    mutationFn: () => authBffClient.post("/logout"),
    onSuccess: () => {
      clearAuth();
      queryClient.clear();
      toast.success("Signed out.");
      router.push(ROUTES.LOGIN);
      router.refresh();
    },
  });

  const handleSearch = (keyword: string) => {
    router.push(
      keyword
        ? `${ROUTES.COURSES_SEARCH}?keyword=${encodeURIComponent(keyword)}`
        : ROUTES.COURSES_SEARCH
    );
  };

  return (
    <SiteHeader
      user={
        user && {
          name: `${user.firstName} ${user.lastName}`,
          isStaff: isAdminRole(user.role),
        }
      }
      isLoading={!isHydrated}
      cartCount={cartItems?.filter((item) => !item.buyLater).length}
      onSearch={handleSearch}
      onSignOut={() => logoutMutation.mutate()}
      isSigningOut={logoutMutation.isPending}
    />
  );
}
