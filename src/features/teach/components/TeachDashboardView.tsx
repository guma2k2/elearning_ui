"use client";

import { useState } from "react";
import { Select } from "@/components/ui/Select";
import { CourseSales } from "@/features/teach/components/CourseSales";
import { DashboardTotals } from "@/features/teach/components/DashboardTotals";
import { RevenuePanel } from "@/features/teach/components/RevenuePanel";
import type { SalesPeriod } from "@/features/teach/salesPeriod";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";

const YEAR_COUNT = 5;

export function TeachDashboardView() {
  const { sales, teach } = useMessages();
  const { formatDate } = useDateFormat();
  // The account can already be in the next year.
  const currentYear = Number(formatDate(new Date().toISOString()).slice(-4));
  const [chosenYear, setChosenYear] = useState<number>();
  const [month, setMonth] = useState<number>();

  const period: SalesPeriod = { year: chosenYear ?? currentYear, month };
  const periodName =
    month === undefined
      ? String(period.year)
      : sales.monthOfYear(month, period.year);

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <h1 className="text-3xl font-bold tracking-tight">{teach.dashboard}</h1>
      <DashboardTotals />
      <section aria-labelledby="sales" className="flex flex-col gap-5 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <h2 id="sales" className="text-xl font-semibold tracking-tight">
            {sales.title}
          </h2>
          <div className="grid grid-cols-[104px_144px] gap-2">
            <Select
              aria-label={sales.year}
              value={String(period.year)}
              onChange={(event) => setChosenYear(Number(event.target.value))}
              options={Array.from({ length: YEAR_COUNT }, (_, index) => {
                const year = String(currentYear - index);
                return { value: year, label: year };
              })}
            />
            <Select
              aria-label={sales.month}
              value={month === undefined ? "" : String(month)}
              onChange={(event) =>
                setMonth(Number(event.target.value) || undefined)
              }
              options={[
                { value: "", label: sales.allMonths },
                ...sales.months.map((label, index) => ({
                  value: String(index + 1),
                  label,
                })),
              ]}
            />
          </div>
        </div>
        <RevenuePanel period={period} periodName={periodName} />
        <CourseSales period={period} periodName={periodName} />
      </section>
    </div>
  );
}
