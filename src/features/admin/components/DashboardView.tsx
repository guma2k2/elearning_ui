"use client";

import { useState } from "react";
import {
  BookOpen,
  Download,
  GraduationCap,
  Loader2,
  ReceiptText,
  Star,
} from "lucide-react";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  useCourseStatisticsQuery,
  useDashboardStatsQuery,
  useExportCourseStatsMutation,
  useExportTimeStatsMutation,
  useTimeStatisticsQuery,
} from "@/features/admin/api/adminApi";
import { formatCurrency } from "@/utils/format";

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 5 }, (_, idx) => {
  const year = String(CURRENT_YEAR - idx);
  return { value: year, label: year };
});

export function DashboardView() {
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);

  const dashboardQuery = useDashboardStatsQuery();
  const timeStatsQuery = useTimeStatisticsQuery(selectedYear);
  const courseStatsQuery = useCourseStatisticsQuery(selectedYear);
  const exportTimeMutation = useExportTimeStatsMutation();
  const exportCourseMutation = useExportCourseStatsMutation();

  const stats = dashboardQuery.data;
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

      {dashboardQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <Card key={idx}>
              <CardContent className="flex items-center justify-between p-5">
                <div className="space-y-2">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-7 w-16" />
                </div>
                <Skeleton className="h-8 w-8 rounded-md" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Total Orders
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {stats?.totalOrders ?? 0}
                </p>
              </div>
              <ReceiptText className="h-8 w-8 text-primary/70" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Total Students
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {stats?.totalStudents ?? 0}
                </p>
              </div>
              <GraduationCap className="h-8 w-8 text-primary/70" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Total Courses
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {stats?.totalCourses ?? 0}
                </p>
              </div>
              <BookOpen className="h-8 w-8 text-primary/70" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Total Reviews
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {stats?.totalReviews ?? 0}
                </p>
              </div>
              <Star className="h-8 w-8 text-amber-500/80" />
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-lg">
            Revenue by Month ({selectedYear})
          </CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={timeStats.length === 0 || exportTimeMutation.isPending}
            onClick={() => exportTimeMutation.mutate(timeStats)}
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
          {timeStatsQuery.isLoading ? (
            <div className="flex h-64 items-end gap-2 pt-6 sm:gap-3" aria-busy="true">
              {[35, 60, 45, 80, 55, 90, 70, 40, 65, 85, 50, 75].map(
                (heightPct, idx) => (
                  <div
                    key={idx}
                    className="flex flex-1 flex-col items-center gap-2"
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
            Course Revenue ({selectedYear})
          </CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={
              courseStats.length === 0 || exportCourseMutation.isPending
            }
            onClick={() => exportCourseMutation.mutate(courseStats)}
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
          {courseStatsQuery.isLoading ? (
            <TableSkeleton columns={4} rows={5} />
          ) : courseStats.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No course sales recorded for {selectedYear}.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5">#</th>
                    <th className="px-4 py-2.5">Course</th>
                    <th className="px-4 py-2.5 text-right">Quantity</th>
                    <th className="px-4 py-2.5 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {courseStats.map((row, idx) => (
                    <tr key={`${row.course}-${idx}`}>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {row.stt ?? idx + 1}
                      </td>
                      <td className="px-4 py-2.5 font-medium">{row.course}</td>
                      <td className="px-4 py-2.5 text-right">{row.quantity}</td>
                      <td className="px-4 py-2.5 text-right font-semibold">
                        {formatCurrency(row.price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
