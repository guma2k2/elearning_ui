import { Badge, type BadgeProps } from "@/components/ui/Badge";
import type { OrderStatus } from "@/types/order";

const ORDER_STATUS_BADGES: Record<
  OrderStatus,
  { label: string; variant: BadgeProps["variant"] }
> = {
  SUCCESS: { label: "Success", variant: "success" },
  PENDING: { label: "Pending", variant: "warning" },
  FAILURE: { label: "Failed", variant: "destructive" },
};

interface OrderStatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
  const { label, variant } = ORDER_STATUS_BADGES[status];
  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
}
