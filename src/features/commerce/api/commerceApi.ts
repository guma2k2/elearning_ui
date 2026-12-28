"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { commerceKeys } from "@/features/commerce/api/commerceKeys";
import { axiosClient } from "@/services/axiosClient";
import { getApiErrorMessage } from "@/types/api";
import type { CartItem, Coupon, LearningCourseItem } from "@/types/cart";
import type { Course } from "@/types/course";
import type { Order, OrderPost, OrderStatusResponse } from "@/types/order";
import type { PaymentRequest, VNPayResponse } from "@/types/payment";
import { MY_LEARNING_QUERY_KEY, ORDER_STATUS } from "@/utils/constants";

export function useCartsQuery(enabled = true) {
  return useQuery({
    queryKey: commerceKeys.carts(),
    queryFn: async () => {
      const response = await axiosClient.get<CartItem[]>("/carts");
      return response.data;
    },
    enabled,
    refetchOnMount: "always",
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

export function useCouponQuery(code?: string) {
  return useQuery({
    queryKey: commerceKeys.coupon(code ?? ""),
    queryFn: async () => {
      const response = await axiosClient.get<Coupon>(
        `/coupons/code/${encodeURIComponent(code ?? "")}`
      );
      return response.data;
    },
    enabled: code !== undefined,
    retry: false,
  });
}

export function useCheckoutCourseQuery(courseId?: number) {
  return useQuery({
    queryKey: commerceKeys.courseCheckout(courseId ?? 0),
    queryFn: async () => {
      const response = await axiosClient.get<Course>(`/courses/${courseId}`);
      return response.data;
    },
    refetchOnMount: "always",
    enabled: courseId !== undefined,
  });
}

export function useCreateOrderMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderPost: OrderPost) => {
      const { data: orderId } = await axiosClient.post<string>(
        "/orders",
        orderPost
      );
      const { data: orders } = await axiosClient.get<Order[]>("/orders/user");
      const order = orders.find((item) => item.id === orderId);
      if (!order) {
        throw new Error("Unable to load your order. Please try again.");
      }
      return order;
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: commerceKeys.orders() }),
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Unable to place your order."));
    },
  });
}

export function useVnPayUrlMutation() {
  return useMutation({
    mutationFn: async (paymentRequest: PaymentRequest) => {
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

const ENROLLMENT_POLL_MS = 3_000;
const ENROLLMENT_TIMEOUT_MS = 30_000;

async function isEnrolledByOrder(order: Order, timeout: number) {
  const { data } = await axiosClient.get<OrderStatusResponse>(
    `/orders/${order.id}/status`,
    { timeout }
  );
  if (data.status === ORDER_STATUS.PENDING) {
    return false;
  }
  // The API enrolls the student shortly after the order is completed.
  const { data: learningItems } = await axiosClient.get<LearningCourseItem[]>(
    "/learning-course/student",
    { timeout }
  );
  return order.orderDetails.every((detail) =>
    learningItems.some((item) => item.course.id === detail.course.id)
  );
}

/** Waits until a 0đ order has enrolled the student. Returns false if it takes too long. */
export function useWaitForEnrollmentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (order: Order) => {
      const deadline = Date.now() + ENROLLMENT_TIMEOUT_MS;
      while (Date.now() < deadline) {
        // The order needs no payment, so a failed check only means "not known yet".
        const isEnrolled = await isEnrolledByOrder(
          order,
          deadline - Date.now()
        ).catch(() => false);
        if (isEnrolled) {
          return true;
        }
        await new Promise((resolve) => setTimeout(resolve, ENROLLMENT_POLL_MS));
      }
      return false;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: commerceKeys.carts() });
      void queryClient.invalidateQueries({ queryKey: commerceKeys.orders() });
      void queryClient.invalidateQueries({ queryKey: MY_LEARNING_QUERY_KEY });
    },
  });
}

const ORDER_UPDATE_DELAY_MS = 3_000;

export function useVnPayCallbackQuery(queryString: string) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: commerceKeys.vnPayCallback(queryString),
    queryFn: async () => {
      try {
        const response = await axiosClient.get<VNPayResponse>(
          `/payments/vn-pay-callback?${queryString}`
        );
        return response.data;
      } finally {
        // The API updates the order, cart and courses shortly after this response.
        setTimeout(() => {
          void queryClient.invalidateQueries({
            queryKey: commerceKeys.carts(),
          });
          void queryClient.invalidateQueries({
            queryKey: commerceKeys.orders(),
          });
          void queryClient.invalidateQueries({
            queryKey: MY_LEARNING_QUERY_KEY,
          });
        }, ORDER_UPDATE_DELAY_MS);
      }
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
