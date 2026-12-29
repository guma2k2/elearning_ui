import { useState } from "react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useRevenueQuery } from "@/features/teach/api/statisticsApi";
import { ReportButton } from "@/features/teach/components/ReportButton";
import {
  RevenueChart,
  type RevenueBar,
} from "@/features/teach/components/RevenueChart";
import { SalesTable } from "@/features/teach/components/SalesTable";
import type { SalesPeriod } from "@/features/teach/salesPeriod";
import { useMessages } from "@/i18n/LanguageProvider";
import { formatCurrency } from "@/utils/format";

interface RevenuePanelProps {
  period: SalesPeriod;
  periodName: string;
}

export function RevenuePanel({ period, periodName }: RevenuePanelProps) {
  const { sales } = useMessages();
  const [isTable, setIsTable] = useState(false);
  const revenueQuery = useRevenueQuery(period);

  if (revenueQuery.isLoadingError) {
    return (
      <LoadErrorAlert
        title={sales.revenueFailed}
        onRetry={revenueQuery.refetch}
      />
    );
  }

  const { year, month } = period;
  const totals = revenueQuery.data;
  const sum = totals?.reduce((result, total) => result + total, 0) ?? 0;

  const toBar = (total: number, index: number): RevenueBar => {
    const position = index + 1;
    if (month === undefined) {
      return {
        name: sales.monthOfYear(position, year),
        label: sales.shortMonths[index],
        total,
      };
    }
    return {
      name: sales.dayOfMonth(position, month, year),
      label: position === 1 || position % 5 === 0 ? String(position) : "",
      total,
    };
  };

  const renderRevenue = (bars: readonly RevenueBar[]) =>
    isTable ? (
      <div
        role="region"
        aria-label={sales.revenueOf(periodName)}
        tabIndex={0}
        className="max-h-[340px] overflow-y-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <SalesTable
          label={sales.revenueOf(periodName)}
          heads={[month === undefined ? sales.month : sales.day, sales.revenue]}
          rows={bars.map(({ name, total }) => ({
            key: name,
            cells: [name, formatCurrency(total)],
          }))}
        />
      </div>
    ) : (
      <RevenueChart
        label={sales.chartLabel(periodName, formatCurrency(sum))}
        bars={bars}
      />
    );

  return (
    <div className="flex flex-col gap-7 rounded-xl border p-4 sm:px-6 sm:py-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div>
          <p className="text-muted-foreground">{sales.revenueOf(periodName)}</p>
          {totals ? (
            <p className="text-[28px] font-bold leading-9 tracking-tight sm:text-[32px] sm:leading-10">
              {formatCurrency(sum)}
            </p>
          ) : (
            <Skeleton className="h-9 w-40 sm:h-10" />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsTable(!isTable)}
          >
            {isTable ? sales.showChart : sales.showTable}
          </Button>
          <ReportButton report="revenue" period={period} hasSales={sum > 0} />
        </div>
      </div>
      {totals ? (
        renderRevenue(totals.map(toBar))
      ) : (
        <Skeleton className="h-60 sm:h-[300px]" />
      )}
    </div>
  );
}
