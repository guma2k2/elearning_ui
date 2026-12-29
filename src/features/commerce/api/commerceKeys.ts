import { CART_QUERY_KEY } from "@/utils/constants";

export const commerceKeys = {
  carts: () => CART_QUERY_KEY,
  orders: () => ["commerce", "orders"] as const,
  orderStatus: (orderId: string) =>
    ["commerce", "order-status", orderId] as const,
  transfer: (orderId: string) => ["commerce", "transfer", orderId] as const,
  checkout: () => ["commerce", "checkout"] as const,
  courseCheckout: (courseId: number) =>
    [...commerceKeys.checkout(), "course", courseId] as const,
  coupon: (code: string) =>
    [...commerceKeys.checkout(), "coupon", code] as const,
  vnPayCallback: (queryString: string) =>
    ["commerce", "vn-pay-callback", queryString] as const,
};
