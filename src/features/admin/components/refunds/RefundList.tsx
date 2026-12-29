import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import type { PaymentRefund } from "@/types/payment";
import { formatCurrency } from "@/utils/format";

const COLUMNS =
  "xl:grid-cols-[minmax(0,1fr)_104px_104px_160px_136px_112px] xl:gap-4";

interface RefundListProps {
  refunds: readonly PaymentRefund[];
  /** The refund that is loaded again before its dialog opens. */
  checkedId?: string;
  onOpen: (refund: PaymentRefund) => void;
}

export function RefundList({ refunds, checkedId, onOpen }: RefundListProps) {
  const { payments, refunds: texts } = useMessages().admin;
  const { formatDateTime } = useDateFormat();

  return (
    <div>
      <div
        aria-hidden
        className={`hidden border-b pb-3 text-xs text-muted-foreground xl:grid ${COLUMNS}`}
      >
        <span>{payments.student}</span>
        <span className="text-right">{texts.sendBack}</span>
        <span className="text-right">{texts.paid}</span>
        <span>{texts.paidWith}</span>
        <span>{payments.time}</span>
      </div>
      <ul className="divide-y">
        {refunds.map((refund) => {
          const sendBack = formatCurrency(refund.refundAmount);

          return (
            <li
              key={refund.paymentId}
              className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-3.5 ${COLUMNS}`}
            >
              <h2 className="min-w-0 break-words text-[15px] font-semibold leading-5">
                {refund.studentEmail}
              </h2>
              <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums xl:contents">
                <span className="font-medium xl:text-right">
                  <span className="font-normal text-muted-foreground xl:sr-only">
                    {texts.sendBack}{" "}
                  </span>
                  {sendBack}
                </span>
                <span className="text-muted-foreground xl:text-right">
                  <span className="xl:sr-only">{texts.paid} </span>
                  {formatCurrency(refund.amount)}
                </span>
                <span>{payments.methods[refund.method]}</span>
                <span className="text-muted-foreground">
                  {formatDateTime(refund.payDate)}
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="col-start-2 row-start-1 self-start xl:col-start-auto xl:row-start-auto xl:self-center xl:justify-self-end"
                aria-label={texts.openOf(sendBack, refund.studentEmail)}
                onClick={() => onOpen(refund)}
              >
                {refund.paymentId === checkedId && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {texts.open}
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
