import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";
import type { DuePayout } from "@/types/payout";
import { formatCurrency } from "@/utils/format";

const COLUMNS =
  "xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_72px_128px_104px] xl:gap-4";

interface DuePayoutListProps {
  payouts: readonly DuePayout[];
  /** The one that is loaded again before its dialog opens. */
  checkedId?: number;
  onPay: (due: DuePayout) => void;
}

export function DuePayoutList({
  payouts,
  checkedId,
  onPay,
}: DuePayoutListProps) {
  const { payouts: texts } = useMessages().admin;

  return (
    <div>
      <div
        aria-hidden
        className={`hidden border-b pb-3 text-xs text-muted-foreground xl:grid ${COLUMNS}`}
      >
        <span>{texts.instructor}</span>
        <span>{texts.bankAccount}</span>
        <span className="text-right">{texts.due.sales}</span>
        <span className="text-right">{texts.due.toPay}</span>
      </div>
      <ul className="divide-y">
        {payouts.map((due) => (
          <li
            key={due.instructorId}
            className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-3.5 ${COLUMNS}`}
          >
            <div className="min-w-0 break-words">
              <h2 className="text-[15px] font-semibold leading-5">
                {due.fullName}
              </h2>
              <p className="text-xs text-muted-foreground">{due.email}</p>
            </div>
            <div className="col-span-2 min-w-0 [overflow-wrap:anywhere] xl:col-span-1">
              {due.account ? (
                <>
                  <span className="tabular-nums">
                    {due.account.accountNumber}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {due.account.bankName}
                  </span>
                </>
              ) : (
                <span className="text-warning-subtle-foreground">
                  {texts.noAccount}
                </span>
              )}
            </div>
            <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums xl:contents">
              <span className="text-muted-foreground xl:text-right">
                <span className="xl:sr-only">{texts.due.sales} </span>
                {due.earningCount}
              </span>
              <span className="font-medium xl:text-right">
                <span className="font-normal text-muted-foreground xl:sr-only">
                  {texts.due.toPay}{" "}
                </span>
                {formatCurrency(due.amount)}
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="col-start-2 row-start-1 self-start xl:col-start-auto xl:row-start-auto xl:self-center xl:justify-self-end"
              aria-label={texts.due.payTo(due.fullName)}
              disabled={!due.account}
              onClick={() => onPay(due)}
            >
              {due.instructorId === checkedId && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              {texts.due.pay}
            </Button>
          </li>
        ))}
      </ul>
      {payouts.some(({ account }) => !account) && (
        <p className="mt-3 max-w-[75ch] text-muted-foreground">
          {texts.due.noAccountHint}
        </p>
      )}
    </div>
  );
}
