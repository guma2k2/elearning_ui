"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { commerceKeys } from "@/features/commerce/api/commerceKeys";
import { axiosClient } from "@/services/axiosClient";
import { getApiErrorMessage } from "@/types/api";
import type { CartItem, Coupon } from "@/types/cart";
import type { Course } from "@/types/course";
import type { Order, OrderPost } from "@/types/order";
import type { PaymentRequest, VNPayResponse } from "@/types/payment";

export function useCartsQuery() {
  return useQuery({
    queryKey: commerceKeys.carts(),
    queryFn: async () => {
      const response = await axiosClient.get<CartItem[]>("/carts");
      return response.data;
    },
  });
}

export function useDeleteCartMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cartId: number) => axiosClient.delete(`/carts/${cartId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: commerceKeys.carts() });
      toast.success("Removed from cart.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to remove item."));
    },
  });
}

export function useToggleBuyLaterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cartId: number) => axiosClient.put(`/carts/${cartId}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: commerceKeys.carts() });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to update cart item."));
    },
  });
}

export function useApplyCouponMutation() {
  return useMutation({
    mutationFn: async (code: string) => {
      const response = await axiosClient.get<Coupon>(
        `/coupons/code/${encodeURIComponent(code)}`
      );
      return response.data;
    },
  });
}

export function useCheckoutCourseQuery(courseId?: number) {
  return useQuery({
    queryKey: commerceKeys.courseCheckout(courseId ?? 0),
    queryFn: async () => {
      const response = await axiosClient.get<Course>(`/courses/${courseId}`);
      return response.data;
    },
    enabled: courseId !== undefined,
  });
}

export interface CreateOrderAndPayInput {
  orderPost: OrderPost;
  bankCode: string;
}

export function useCreateOrderAndPayMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderPost, bankCode }: CreateOrderAndPayInput) => {
      const { data: orderId } = await axiosClient.post<number>(
        "/orders",
        orderPost
      );
      void queryClient.invalidateQueries({ queryKey: commerceKeys.orders() });

      const paymentRequest: PaymentRequest = {
        orderId,
        ...(bankCode && { bankCode }),
      };
      const response = await axiosClient.post<VNPayResponse>(
        "/payments/vn-pay",
        paymentRequest
      );
      return response.data.paymentUrl;
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to initiate payment."));
    },
  });
}

export function useVnPayCallbackQuery(queryString: string) {
  return useQuery({
    queryKey: commerceKeys.vnPayCallback(queryString),
    queryFn: async () => {
      const response = await axiosClient.get<VNPayResponse>(
        `/payments/vn-pay-callback?${queryString}`
      );
      return response.data;
    },
    retry: false,
    staleTime: Infinity,
  });
}

export function useUserOrdersQuery() {
  return useQuery({
    queryKey: commerceKeys.orders(),
    queryFn: async () => {
      const response = await axiosClient.get<Order[]>("/orders/user");
      return response.data;
    },
  });
}
