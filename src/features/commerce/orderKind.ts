import type { BadgeProps } from "@/components/ui/Badge";
import type { Messages } from "@/i18n/en";
import type { Order } from "@/types/order";
import { ORDER_STATUS } from "@/utils/constants";

export const ORDER_TABS = ["all", "paid", "waiting", "notPaid"] as const;

export type OrderTab = (typeof ORDER_TABS)[number];

interface OrderKind {
  tab: Exclude<OrderTab, "all">;
  badge: keyof Messages["orders"]["badges"];
  variant: BadgeProps["variant"];
}

export function getOrderKind({ status, failureCode }: Order): OrderKind {
  if (status === ORDER_STATUS.SUCCESS) {
    return { tab: "paid", badge: "paid", variant: "success" };
  }
  if (status === ORDER_STATUS.PENDING) {
    return { tab: "waiting", badge: "pending", variant: "warning" };
  }
  return failureCode === "UNDER_REVIEW"
    ? { tab: "waiting", badge: "review", variant: "warning" }
    : { tab: "notPaid", badge: "notPaid", variant: "destructive" };
}
