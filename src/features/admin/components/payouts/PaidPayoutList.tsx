import { Landmark } from "lucide-react";
import { PagedList } from "@/components/PagedList";
import { usePaidPayoutsQuery } from "@/features/admin/api/payoutsApi";
import {
  payoutsRoute,
  type PayoutFilters,
} from "@/features/admin/payoutFilters";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import { formatCurrency, formatMonth } from "@/utils/format";

const COLUMNS =
  "xl:grid-cols-[minmax(0,1fr)_128px_minmax(0,1fr)_minmax(0,1fr)_120px] xl:gap-4";

export function PaidPayoutList({ filters }: { filters: PayoutFilters }) {
  const { admin, sales } = useMessages();
  const { formatDate } = useDateFormat();
  const { amount, instructor, paid: texts } = admin.payouts;

  return (
    <PagedList
      query={usePaidPayoutsQuery(filters.pageNum)}
      getPageRoute={(pageNum) => payoutsRoute({ ...filters, pageNum })}
      texts={texts}
      emptyIcon={Landmark}
    >
      {(payouts) => (
        <div>
          <div
            aria-hidden
            className={`hidden border-b pb-3 text-xs text-muted-foreground xl:grid ${COLUMNS}`}
          >
            <span>{instructor}</span>
            <span>{texts.month}</span>
            <span>{texts.sentTo}</span>
            <span>{texts.reference}</span>
            <span className="text-right">{amount}</span>
          </div>
          <ul className="divide-y">
            {payouts.map((payout) => (
              <li
                key={payout.id}
                className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-3.5 tabular-nums [overflow-wrap:anywhere] ${COLUMNS}`}
              >
                <div className="min-w-0">
                  <h2 className="text-[15px] font-semibold leading-5">
                    {payout.fullName}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {payout.email}
                    <br />
                    {texts.paidOn(formatDate(payout.paidAt))}
                  </p>
                </div>
                <span className="col-span-2 xl:col-span-1">
                  {formatMonth(payout.month, sales)}
                </span>
                <span className="col-span-2 xl:col-span-1">
                  <span className="text-muted-foreground xl:sr-only">
                    {texts.sentTo}{" "}
                  </span>
                  {payout.account.accountNumber}
                  <span className="block text-xs text-muted-foreground">
                    {payout.account.bankName}, {payout.account.accountName}
                  </span>
                </span>
                <span className="col-span-2 xl:col-span-1">
                  <span className="text-muted-foreground xl:sr-only">
                    {texts.reference}{" "}
                  </span>
                  {payout.reference}
                </span>
                <span className="col-start-2 row-start-1 self-start font-medium xl:col-start-auto xl:row-start-auto xl:self-center xl:text-right">
                  <span className="sr-only">{amount} </span>
                  {formatCurrency(payout.amount)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </PagedList>
  );
}
