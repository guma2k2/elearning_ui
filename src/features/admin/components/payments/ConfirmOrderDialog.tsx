import type { FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { OrderStatusCell } from "@/features/admin/components/orders/OrderStatusCell";
import { DecisionDialog } from "@/features/admin/components/payments/DecisionDialog";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminOrder } from "@/types/admin";
import { formatCurrency } from "@/utils/format";

interface ConfirmOrderDialogProps {
  order: AdminOrder;
  transferAmount: number;
  isPending: boolean;
  error: Error | null;
  onConfirm: () => void;
  onBack: () => void;
  onClose: () => void;
}

/** Shows who gets which courses, because a wrong order can't be corrected. */
export function ConfirmOrderDialog({
  order,
  transferAmount,
  isPending,
  error,
  onConfirm,
  onBack,
  onClose,
}: ConfirmOrderDialogProps) {
  const { orders, payments } = useMessages().admin;
  const { formatDateTime } = useDateFormat();
  const texts = payments.transfers;
  const transfer = formatCurrency(transferAmount);
  const total = formatCurrency(order.totalPrice);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onConfirm();
  };

  return (
    <DecisionDialog
      title={texts.confirmTitle}
      description={texts.confirmText(transfer, order.student)}
      submitLabel={texts.confirm}
      isPending={isPending}
      error={error}
      onSubmit={handleSubmit}
      onBack={onBack}
      onClose={onClose}
    >
      <OrderStatusCell order={order} />
      <ul className="divide-y border-y">
        {order.orderDetails.map(({ id, course, finalPrice }) => (
          <li key={id} className="flex justify-between gap-4 py-3">
            <span className="min-w-0 break-words">{course.title}</span>
            <span className="shrink-0 tabular-nums">
              {formatCurrency(finalPrice)}
            </span>
          </li>
        ))}
      </ul>
      <dl className="space-y-2.5 tabular-nums">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{orders.time}</dt>
          <dd>{formatDateTime(order.createdAt)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 font-bold">
          <dt>{orders.total}</dt>
          <dd className="text-lg">{total}</dd>
        </div>
      </dl>
      {order.totalPrice === transferAmount ? (
        <p>{texts.sameAmount}</p>
      ) : (
        <Alert variant="warning" title={texts.otherAmountTitle}>
          {texts.otherAmount(transfer, total)}
        </Alert>
      )}
    </DecisionDialog>
  );
}
