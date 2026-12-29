import { CourseImage } from "@/components/CourseImage";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { Price } from "@/components/Price";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { ORDER_FAILURE_MESSAGES } from "@/features/commerce/orderFailureMessages";
import type { Order } from "@/types/order";
import { formatCurrency, formatDate } from "@/utils/format";

interface OrderDetailsDialogProps {
  order: Order;
  onClose: () => void;
}

export function OrderDetailsDialog({ order, onClose }: OrderDetailsDialogProps) {
  return (
    <Dialog open onOpenChange={onClose} className="max-w-2xl">
      <DialogHeader>
        <DialogTitle>Order #{order.id}</DialogTitle>
        <DialogDescription>
          Placed on {formatDate(order.createdAt)}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-4 rounded-lg border bg-muted/30 p-4 text-sm sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Status</p>
            <OrderStatusBadge status={order.status} className="mt-1" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Coupon</p>
            <p className="mt-1 font-medium">{order.coupon}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="mt-1 font-bold">{formatCurrency(order.totalPrice)}</p>
          </div>
        </div>

        {order.failureCode && (
          <p className="text-sm">{ORDER_FAILURE_MESSAGES[order.failureCode]}</p>
        )}

        <div className="divide-y rounded-lg border">
          {order.orderDetails.map((detail) => (
            <div key={detail.id} className="flex items-center gap-3 p-3 text-sm">
              <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded border bg-muted">
                <CourseImage course={detail.course} sizes="80px" />
              </div>
              <p className="min-w-0 flex-1 truncate font-medium">
                {detail.course.title}
              </p>
              <div className="flex shrink-0 flex-col items-end">
                <Price
                  amount={detail.finalPrice}
                  originalAmount={detail.price}
                  className="font-semibold"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Dialog>
  );
}
