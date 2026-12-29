"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  useCourseStatisticsQuery,
  useExportCourseStatsMutation,
  useExportTimeStatsMutation,
  useTimeStatisticsQuery,
} from "@/features/admin/api/adminApi";
import { DashboardStatCards } from "@/features/admin/components/DashboardStatCards";
import type { CourseStatistic } from "@/types/admin";
import { formatCurrency } from "@/utils/format";

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 5 }, (_, idx) => {
  const year = String(CURRENT_YEAR - idx);
  return { value: year, label: year };
});

const COURSE_COLUMNS: readonly DataTableColumn<
  CourseStatistic & { position: number }
>[] = [
  {
    key: "position",
    header: "#",
    cell: (row) => row.position,
    className: "text-muted-foreground",
  },
  {
    key: "course",
    header: "Course",
    cell: (row) => row.course,
    className: "font-medium",
  },
  {
    key: "quantity",
    header: "Quantity",
    align: "right",
    cell: (row) => row.quantity,
  },
  {
    key: "revenue",
    header: "Revenue",
    align: "right",
    cell: (row) => formatCurrency(row.price),
    className: "font-semibold",
  },
];

export function DashboardView() {
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);

  const timeStatsQuery = useTimeStatisticsQuery(selectedYear);
  const courseStatsQuery = useCourseStatisticsQuery(selectedYear);
  const exportTimeMutation = useExportTimeStatsMutation();
  const exportCourseMutation = useExportCourseStatsMutation();

  const timeStats = timeStatsQuery.data ?? [];
  const courseStats = courseStatsQuery.data ?? [];
  const maxRevenue = Math.max(1, ...timeStats.map((item) => item.total));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Overview of platform activity and revenue statistics.
          </p>
        </div>

        <div className="w-36">
          <Select
            aria-label="Filter year"
            value={String(selectedYear)}
            onChange={(event) => setSelectedYear(Number(event.target.value))}
            options={YEAR_OPTIONS}
          />
        </div>
      </div>

      <DashboardStatCards />

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-lg">
            Revenue by month ({selectedYear})
          </CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={timeStats.length === 0 || exportTimeMutation.isPending}
            onClick={() => exportTimeMutation.mutate(selectedYear)}
          >
            {exportTimeMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Export Excel
          </Button>
        </CardHeader>
        <CardContent>
          {timeStatsQuery.isPending ? (
            <div className="flex h-64 items-end gap-2 pt-6 sm:gap-3" aria-busy="true">
              {[35, 60, 45, 80, 55, 90, 70, 40, 65, 85, 50, 75].map(
                (heightPct, idx) => (
                  <div
                    key={idx}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                  >
                    <Skeleton
                      className="w-full rounded-t"
                      style={{ height: `${heightPct}%` }}
                    />
                    <Skeleton className="h-3 w-8" />
                  </div>
                )
              )}
            </div>
          ) : timeStatsQuery.isLoadingError ? (
            <LoadErrorAlert
              title="Unable to load the revenue by month."
              onRetry={timeStatsQuery.refetch}
            />
          ) : timeStats.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No revenue data available for {selectedYear}.
            </p>
          ) : (
            <div className="flex h-64 items-end gap-2 overflow-x-auto pt-6 sm:gap-3">
              {timeStats.map((item) => {
                const heightPct = Math.max(
                  4,
                  Math.round((item.total / maxRevenue) * 100)
                );
                return (
                  <div
                    key={item.name}
                    className="flex min-w-[40px] flex-1 flex-col items-center gap-2"
                    title={`${item.name}: ${formatCurrency(item.total)}`}
                  >
                    <span className="text-[10px] text-muted-foreground">
                      {item.total > 0
                        ? `${Math.round(item.total / 1000)}k`
                        : "0"}
                    </span>
                    <div className="flex h-44 w-full items-end rounded-t bg-muted/40">
                      <div
                        className="w-full rounded-t bg-primary transition-all"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">
                      {item.name}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-lg">
            Course revenue ({selectedYear})
          </CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={
              courseStats.length === 0 || exportCourseMutation.isPending
            }
            onClick={() => exportCourseMutation.mutate(selectedYear)}
          >
            {exportCourseMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Export Excel
          </Button>
        </CardHeader>
        <CardContent>
          {courseStatsQuery.isLoadingError ? (
            <LoadErrorAlert
              title="Unable to load the course revenue."
              onRetry={courseStatsQuery.refetch}
            />
          ) : (
            <DataTable
              label="Course revenue"
              columns={COURSE_COLUMNS}
              rows={courseStats.map((row, index) => ({
                ...row,
                position: index + 1,
              }))}
              getRowKey={(row) => row.position}
              emptyMessage={`No course sales recorded for ${selectedYear}.`}
              isLoading={courseStatsQuery.isPending}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
