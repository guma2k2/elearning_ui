"use client";

import { useQuery } from "@tanstack/react-query";
import { axiosClient } from "@/services/axiosClient";
import type { CartItem } from "@/types/cart";
import { CART_QUERY_KEY } from "@/utils/constants";

interface CartQueryOptions {
  enabled: boolean;
  refetchOnMount?: "always";
}

export function useCartQuery(options: CartQueryOptions) {
  return useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: async () => {
      const response = await axiosClient.get<CartItem[]>("/carts");
      return response.data;
    },
    ...options,
  });
}
