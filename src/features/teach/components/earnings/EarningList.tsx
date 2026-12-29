import { Tag } from "lucide-react";
import { PagedList } from "@/components/PagedList";
import { Badge } from "@/components/ui/Badge";
import { useEarningsQuery } from "@/features/teach/api/earningsApi";
import { earningsRoute } from "@/features/teach/earningsFilters";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import { formatCurrency } from "@/utils/format";

const COLUMNS =
  "xl:grid-cols-[minmax(0,1fr)_120px_96px_120px_120px] xl:gap-4";

export function EarningList({ pageNum }: { pageNum: number }) {
  const { sales: texts } = useMessages().earnings;
  const { formatDateTime } = useDateFormat();

  return (
    <PagedList
      query={useEarningsQuery(pageNum)}
      getPageRoute={(page) => earningsRoute({ view: "sales", pageNum: page })}
      texts={texts}
      emptyIcon={Tag}
    >
      {(earnings) => (
        <div>
          <div
            aria-hidden
            className={`hidden border-b pb-3 text-xs text-muted-foreground xl:grid ${COLUMNS}`}
          >
            <span>{texts.course}</span>
            <span className="text-right">{texts.studentPaid}</span>
            <span className="text-right">{texts.share}</span>
            <span className="text-right">{texts.youGet}</span>
            <span>{texts.status}</span>
          </div>
          <ul className="divide-y">
            {earnings.map((earning, index) => (
              // The API sends no id, and the same course can be sold twice in one moment.
              <li
                key={index}
                className={`grid items-center gap-y-2 py-3.5 ${COLUMNS}`}
              >
                <div className="min-w-0 break-words">
                  <h2 className="text-[15px] font-semibold leading-5">
                    {earning.courseTitle}
                  </h2>
                  <p className="text-xs tabular-nums text-muted-foreground">
                    {formatDateTime(earning.earnedAt)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums xl:contents">
                  <span className="text-muted-foreground xl:text-right">
                    <span className="xl:sr-only">{texts.studentPaid} </span>
                    {formatCurrency(earning.finalPrice)}
                  </span>
                  <span className="text-muted-foreground xl:text-right">
                    <span className="xl:sr-only">{texts.share} </span>
                    {earning.instructorPercent}%
                  </span>
                  <span className="font-medium xl:text-right">
                    <span className="font-normal text-muted-foreground xl:sr-only">
                      {texts.youGet}{" "}
                    </span>
                    {formatCurrency(earning.amount)}
                  </span>
                  <span>
                    <Badge
                      variant={earning.paid ? "success" : "secondary"}
                      className="whitespace-nowrap"
                    >
                      {earning.paid ? texts.paid : texts.unpaid}
                    </Badge>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </PagedList>
  );
}
