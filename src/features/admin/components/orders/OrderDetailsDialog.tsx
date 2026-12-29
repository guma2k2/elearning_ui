import { Copy, StickyNote } from "lucide-react";
import { toast } from "sonner";
import { Price } from "@/components/Price";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { OrderStatusCell } from "@/features/admin/components/orders/OrderStatusCell";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminOrder } from "@/types/admin";
import { NO_COUPON, ORDER_STATUS } from "@/utils/constants";
import { formatCurrency } from "@/utils/format";

interface OrderDetailsDialogProps {
  order: AdminOrder;
  onCancel: () => void;
  onClose: () => void;
}

export function OrderDetailsDialog({
  order,
  onCancel,
  onClose,
}: OrderDetailsDialogProps) {
  const { admin, coupon, orders } = useMessages();
  const { formatDateTime } = useDateFormat();

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(order.id);
      toast.success(admin.orders.copied);
    } catch {
      toast.error(admin.orders.copyFailed);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogHeader>
        <DialogTitle>{admin.orders.order}</DialogTitle>
        <DialogDescription className="break-words tabular-nums">
          {formatDateTime(order.createdAt)}, {order.student}
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-4 text-sm">
        <div className="flex items-center gap-2">
          <code className="min-w-0 break-all text-[13px]">{order.id}</code>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="shrink-0"
            aria-label={admin.orders.copyId}
            onClick={copyId}
          >
            <Copy className="h-[18px] w-[18px]" />
          </Button>
        </div>
        <OrderStatusCell order={order} />
        {order.reasonFailed && (
          <p className="flex items-start gap-2.5 rounded-lg bg-muted p-3">
            <StickyNote className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span className="min-w-0 whitespace-pre-line break-words">
              {order.reasonFailed}{" "}
              <span className="text-muted-foreground">
                {admin.orders.internalNote}
              </span>
            </span>
          </p>
        )}
        <ul className="divide-y border-y">
          {order.orderDetails.map(({ id, course, price, finalPrice }) => (
            <li key={id} className="flex justify-between gap-4 py-3">
              <span className="min-w-0 break-words">{course.title}</span>
              <span className="flex shrink-0 flex-col items-end tabular-nums">
                <Price amount={finalPrice} originalAmount={price} />
              </span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2.5">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted-foreground">{coupon.label}</dt>
            <dd className="min-w-0 break-words text-right">
              {order.coupon === NO_COUPON ? orders.noCoupon : order.coupon}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 font-bold">
            <dt className="text-base">{admin.orders.total}</dt>
            <dd className="text-2xl tabular-nums tracking-tight">
              {formatCurrency(order.totalPrice)}
            </dd>
          </div>
        </dl>
      </div>
      {order.status === ORDER_STATUS.PENDING && (
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            {admin.orders.cancel.open}
          </Button>
        </DialogFooter>
      )}
    </Dialog>
  );
}
