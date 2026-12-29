import { Landmark } from "lucide-react";
import { PagedList } from "@/components/PagedList";
import { usePayoutsQuery } from "@/features/teach/api/earningsApi";
import { earningsRoute } from "@/features/teach/earningsFilters";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import { formatCurrency, formatMonth } from "@/utils/format";

const COLUMNS =
  "xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_128px] xl:gap-4";

export function PayoutList({ pageNum }: { pageNum: number }) {
  const { earnings, sales } = useMessages();
  const { formatDate } = useDateFormat();
  const texts = earnings.payouts;

  return (
    <PagedList
      query={usePayoutsQuery(pageNum)}
      getPageRoute={(page) => earningsRoute({ view: "payouts", pageNum: page })}
      texts={texts}
      emptyIcon={Landmark}
    >
      {(payouts) => (
        <div>
          <div
            aria-hidden
            className={`hidden border-b pb-3 text-xs text-muted-foreground xl:grid ${COLUMNS}`}
          >
            <span>{texts.month}</span>
            <span>{texts.sentTo}</span>
            <span>{texts.reference}</span>
            <span className="text-right">{texts.amount}</span>
          </div>
          <ul className="divide-y">
            {payouts.map((payout) => (
              <li
                key={payout.paidAt}
                className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-3.5 tabular-nums ${COLUMNS}`}
              >
                <div>
                  <h2 className="text-[15px] font-semibold leading-5">
                    {formatMonth(payout.month, sales)}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {texts.paidOn(formatDate(payout.paidAt))}
                  </p>
                </div>
                <span className="col-span-2 [overflow-wrap:anywhere] xl:col-span-1">
                  <span className="text-muted-foreground xl:sr-only">
                    {texts.sentTo}{" "}
                  </span>
                  {payout.accountNumber}
                </span>
                <span className="col-span-2 [overflow-wrap:anywhere] xl:col-span-1">
                  <span className="text-muted-foreground xl:sr-only">
                    {texts.reference}{" "}
                  </span>
                  {payout.reference}
                </span>
                <span className="col-start-2 row-start-1 font-medium xl:col-start-auto xl:row-start-auto xl:text-right">
                  <span className="sr-only">{texts.amount} </span>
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
