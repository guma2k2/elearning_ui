import type { OrderFailureCode } from "@/types/order";

export const ORDER_FAILURE_MESSAGES: Record<OrderFailureCode, string> = {
  PAYMENT_FAILED: "The payment failed or was cancelled. Please order again.",
  EXPIRED: "This order was not paid within 15 minutes. Please order again.",
  REPLACED:
    "Replaced by a newer order, or the course was bought with another order.",
  CANCELLED_BY_ADMIN: "Cancelled by an admin. Please contact support.",
  UNDER_REVIEW: "Your payment is being checked. Please do not pay again.",
};
