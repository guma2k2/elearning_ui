import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useUnmatchedTransfersQuery } from "@/features/admin/api/paymentsApi";
import { PagedList } from "@/features/admin/components/PagedList";
import { AssignTransferDialog } from "@/features/admin/components/payments/AssignTransferDialog";
import { PaidTwiceDialog } from "@/features/admin/components/payments/PaidTwiceDialog";
import { paymentsRoute } from "@/features/admin/paymentFilters";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import type { UnmatchedTransfer } from "@/types/payment";
import { formatCurrency } from "@/utils/format";

const COLUMNS =
  "xl:grid-cols-[minmax(0,1fr)_220px_104px_136px_96px] xl:gap-4";

export function TransferList({ pageNum }: { pageNum: number }) {
  const { payments } = useMessages().admin;
  const { formatDateTime } = useDateFormat();
  const query = useUnmatchedTransfersQuery(pageNum);
  // Kept when the list loads again, so the dialog doesn't close by itself.
  const [openTransfer, setOpenTransfer] = useState<UnmatchedTransfer | null>(
    null
  );
  const texts = payments.transfers;
  const TransferDialog =
    openTransfer?.reason === "ALREADY_PAID"
      ? PaidTwiceDialog
      : AssignTransferDialog;

  return (
    <>
      <PagedList
        query={query}
        getPageRoute={(page) =>
          paymentsRoute({ view: "transfers", pageNum: page })
        }
        texts={texts}
      >
        {(items) => (
          <div>
            <div
              aria-hidden
              className={`hidden border-b pb-3 text-xs text-muted-foreground xl:grid ${COLUMNS}`}
            >
              <span>{payments.transferNote}</span>
              <span>{payments.problem}</span>
              <span className="text-right">{payments.amount}</span>
              <span>{payments.time}</span>
            </div>
            <ul className="divide-y">
              {items.map((transfer) => {
                const { id, provider, referenceCode } = transfer;
                const amount = formatCurrency(transfer.amount);
                const time = formatDateTime(transfer.paidAt);

                return (
                  <li
                    key={id}
                    className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-3.5 ${COLUMNS}`}
                  >
                    <div className="min-w-0 break-words">
                      <h2 className="text-[15px] font-semibold leading-5">
                        {transfer.content || payments.noNote}
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        {payments.methods[provider]}
                        {referenceCode && `, ${referenceCode}`}
                      </p>
                    </div>
                    <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums xl:contents">
                      <span className="w-full xl:w-auto">
                        {texts.reasons[transfer.reason]}
                      </span>
                      <span className="font-medium xl:text-right">
                        {amount}
                      </span>
                      <span className="text-muted-foreground">{time}</span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="col-start-2 row-start-1 self-start xl:col-start-auto xl:row-start-auto xl:self-center xl:justify-self-end"
                      aria-label={texts.openOf(amount, time)}
                      onClick={() => setOpenTransfer(transfer)}
                    >
                      {texts.open}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </PagedList>
      {openTransfer && (
        <TransferDialog
          transfer={openTransfer}
          onClose={() => setOpenTransfer(null)}
        />
      )}
    </>
  );
}
