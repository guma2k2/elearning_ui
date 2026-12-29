import { useState } from "react";
import { Ban, Ellipsis, Eye } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DropdownMenu, DropdownMenuItem } from "@/components/ui/DropdownMenu";
import { CancelOrderDialog } from "@/features/admin/components/orders/CancelOrderDialog";
import { OrderDetailsDialog } from "@/features/admin/components/orders/OrderDetailsDialog";
import { OrderStatusCell } from "@/features/admin/components/orders/OrderStatusCell";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminOrder } from "@/types/admin";
import { ORDER_STATUS } from "@/utils/constants";
import { formatCurrency } from "@/utils/format";

const COLUMNS =
  "md:grid-cols-[minmax(0,1fr)_148px_104px_136px_40px] md:gap-4";

export function OrderList({ orders }: { orders: readonly AdminOrder[] }) {
  const { admin, orders: orderTexts } = useMessages();
  const { formatDateTime } = useDateFormat();
  const [openId, setOpenId] = useState<string | null>(null);
  const [cancelledId, setCancelledId] = useState<string | null>(null);
  const openOrder = orders.find(({ id }) => id === openId);

  return (
    <div>
      <div
        aria-hidden
        className={`hidden border-b pb-3 text-xs text-muted-foreground md:grid ${COLUMNS}`}
      >
        <span>{admin.orders.order}</span>
        <span>{admin.orders.status}</span>
        <span>{admin.orders.total}</span>
        <span>{admin.orders.time}</span>
      </div>
      <ul className="divide-y">
        {orders.map((order) => {
          const { id, orderDetails, student } = order;
          const time = formatDateTime(order.createdAt);
          const label = admin.orders.actionsFor(student, time);

          return (
            <li
              key={id}
              className={`grid grid-cols-[minmax(0,1fr)_40px] items-center gap-x-3 gap-y-2 py-3.5 ${COLUMNS}`}
            >
              <div className="min-w-0 break-words">
                <h2 className="text-[15px] font-semibold leading-5">
                  <button
                    type="button"
                    onClick={() => setOpenId(id)}
                    className="rounded-sm text-left hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {orderTexts.name(
                      orderDetails[0].course.title,
                      orderDetails.length - 1
                    )}
                  </button>
                </h2>
                <p className="text-xs text-muted-foreground">{student}</p>
              </div>
              <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums md:contents">
                <OrderStatusCell order={order} />
                <span className="font-medium">
                  {formatCurrency(order.totalPrice)}
                </span>
                <span className="text-muted-foreground">{time}</span>
              </div>
              <div className="col-start-2 row-start-1 self-start md:col-start-auto md:row-start-auto md:self-center">
                <DropdownMenu
                  label={label}
                  trigger={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={label}
                    >
                      <Ellipsis className="h-[18px] w-[18px]" />
                    </Button>
                  }
                >
                  <DropdownMenuItem onClick={() => setOpenId(id)}>
                    <Eye className="h-4 w-4" />
                    {admin.orders.details}
                  </DropdownMenuItem>
                  {order.status === ORDER_STATUS.PENDING && (
                    <DropdownMenuItem
                      destructive
                      onClick={() => setCancelledId(id)}
                    >
                      <Ban className="h-4 w-4" />
                      {admin.orders.cancel.confirm}
                    </DropdownMenuItem>
                  )}
                </DropdownMenu>
              </div>
            </li>
          );
        })}
      </ul>

      {openOrder && (
        <OrderDetailsDialog
          order={openOrder}
          onCancel={() => {
            setOpenId(null);
            setCancelledId(openOrder.id);
          }}
          onClose={() => setOpenId(null)}
        />
      )}
      {cancelledId && (
        <CancelOrderDialog
          orderId={cancelledId}
          onClose={() => setCancelledId(null)}
        />
      )}
    </div>
  );
}
