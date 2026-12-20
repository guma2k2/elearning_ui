"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { commerceKeys } from "@/features/commerce/api/commerceKeys";
import { axiosClient } from "@/services/axiosClient";
import { getApiErrorMessage } from "@/types/api";
import type { CartItem, Coupon } from "@/types/cart";
import type { Course } from "@/types/course";
import type { Order, OrderPost, OrderStatusPost } from "@/types/order";
import type {
  PaymentCallbackPost,
  PaymentRequest,
  VNPayResponse,
} from "@/types/payment";
import { ORDER_STATUS } from "@/utils/constants";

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
  amount: number;
  bankCode: string;
}

export function useCreateOrderAndPayMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderPost,
      amount,
      bankCode,
    }: CreateOrderAndPayInput) => {
      const orderResponse = await axiosClient.post<number>("/orders", orderPost);
      const orderId = orderResponse.data;

      const paymentRequest: PaymentRequest = {
        amount,
        bankCode,
        orderId,
      };
      const paymentResponse = await axiosClient.post<VNPayResponse>(
        "/payments/vn-pay",
        paymentRequest
      );

      void queryClient.invalidateQueries({ queryKey: commerceKeys.carts() });
      return paymentResponse.data.paymentUrl;
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to initiate payment."));
    },
  });
}

export interface ProcessVnPayCallbackInput {
  payment: PaymentCallbackPost;
  responseCode: string;
}

export function useProcessVnPayCallbackMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      payment,
      responseCode,
    }: ProcessVnPayCallbackInput) => {
      const numericOrderId = Number(payment.orderId);
      if (responseCode === "00") {
        try {
          await axiosClient.post("/payments/vn-pay-success", payment);
          await axiosClient.put(
            `/orders/${numericOrderId}/status/${ORDER_STATUS.SUCCESS}`
          );
          void queryClient.invalidateQueries({
            queryKey: commerceKeys.myLearning(),
          });
          void queryClient.invalidateQueries({ queryKey: commerceKeys.carts() });
          void queryClient.invalidateQueries({
            queryKey: commerceKeys.orders(),
          });
          return { success: true };
        } catch (error) {
          await axiosClient
            .put(`/orders/${numericOrderId}/status/${ORDER_STATUS.CANCEL}`)
            .catch(() => undefined);
          throw error;
        }
      }

      const body: OrderStatusPost = {
        status: ORDER_STATUS.FAILURE,
        reason: "Transaction unsuccessful",
      };
      await axiosClient.put(`/admin/orders/${payment.orderId}/status`, body);
      return { success: false };
    },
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
