import { Badge, type BadgeProps } from "@/components/ui/Badge";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminOrder } from "@/types/admin";
import type { OrderStatus } from "@/types/order";
import { cn } from "@/utils/cn";

const STATUS_BADGES: Record<OrderStatus, BadgeProps["variant"]> = {
  PENDING: "warning",
  SUCCESS: "success",
  FAILURE: "secondary",
};

interface OrderStatusCellProps {
  order: AdminOrder;
  className?: string;
}

/** The status, and why a failed order failed. */
export function OrderStatusCell({ order, className }: OrderStatusCellProps) {
  const { admin } = useMessages();
  const { status, failureCode } = order;

  return (
    <div className={cn("flex flex-wrap items-center gap-x-2 gap-y-1", className)}>
      <Badge variant={STATUS_BADGES[status]} className="whitespace-nowrap">
        {admin.orders.statuses[status]}
      </Badge>
      {failureCode && (
        <span
          className={cn(
            "text-xs",
            failureCode === "UNDER_REVIEW"
              ? "font-medium text-warning-subtle-foreground"
              : "text-muted-foreground"
          )}
        >
          {admin.orders.failures[failureCode]}
        </span>
      )}
    </div>
  );
}
