import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { usePaymentReviewsQuery } from "@/features/admin/api/paymentsApi";
import { PagedList } from "@/features/admin/components/PagedList";
import { CheckPaymentDialog } from "@/features/admin/components/payments/CheckPaymentDialog";
import { paymentsRoute } from "@/features/admin/paymentFilters";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import type { PaymentReview } from "@/types/payment";
import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/format";

const COLUMNS =
  "xl:grid-cols-[minmax(0,1fr)_168px_104px_104px_136px_96px] xl:gap-4";

export function PaymentCheckList({ pageNum }: { pageNum: number }) {
  const { payments } = useMessages().admin;
  const { formatDateTime } = useDateFormat();
  const query = usePaymentReviewsQuery(pageNum);
  // Kept when the list loads again, so the dialog doesn't close by itself.
  const [openPayment, setOpenPayment] = useState<PaymentReview | null>(null);
  const texts = payments.check;

  return (
    <>
      <PagedList
        query={query}
        getPageRoute={(page) => paymentsRoute({ view: "check", pageNum: page })}
        texts={texts}
      >
        {(items) => (
          <div>
            <div
              aria-hidden
              className={`hidden border-b pb-3 text-xs text-muted-foreground xl:grid ${COLUMNS}`}
            >
              <span>{payments.student}</span>
              <span>{payments.problem}</span>
              <span className="text-right">{payments.orderAmount}</span>
              <span className="text-right">{payments.arrived}</span>
              <span>{payments.time}</span>
            </div>
            <ul className="divide-y">
              {items.map((payment) => (
                <li
                  key={payment.paymentId}
                  className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-3.5 ${COLUMNS}`}
                >
                  <div className="min-w-0 break-words">
                    <h2 className="text-[15px] font-semibold leading-5">
                      {payment.studentEmail}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {payments.methods[payment.method]}
                    </p>
                  </div>
                  <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums xl:contents">
                    <span className="w-full xl:w-auto">
                      {texts.reasons[payment.reason]}
                    </span>
                    <span className="xl:text-right">
                      <span className="text-muted-foreground xl:sr-only">
                        {payments.orderAmount}{" "}
                      </span>
                      {formatCurrency(payment.amount)}
                    </span>
                    <span
                      className={cn(
                        "xl:text-right",
                        payment.receivedAmount === null
                          ? "text-muted-foreground"
                          : "text-warning-subtle-foreground"
                      )}
                    >
                      <span className="text-muted-foreground xl:sr-only">
                        {payments.arrived}{" "}
                      </span>
                      {payment.receivedAmount === null
                        ? payments.notKnown
                        : formatCurrency(payment.receivedAmount)}
                    </span>
                    <span className="text-muted-foreground">
                      {formatDateTime(payment.resultAt)}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="col-start-2 row-start-1 self-start xl:col-start-auto xl:row-start-auto xl:self-center xl:justify-self-end"
                    aria-label={texts.openOf(payment.studentEmail)}
                    onClick={() => setOpenPayment(payment)}
                  >
                    {texts.open}
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </PagedList>
      {openPayment && (
        <CheckPaymentDialog
          payment={openPayment}
          onClose={() => setOpenPayment(null)}
        />
      )}
    </>
  );
}
