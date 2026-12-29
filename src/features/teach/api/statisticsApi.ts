"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  toDateRange,
  toPeriodCode,
  type SalesPeriod,
} from "@/features/teach/salesPeriod";
import { useMessages } from "@/i18n/LanguageProvider";
import { axiosClient } from "@/services/axiosClient";
import { downloadExcel } from "@/services/downloadExcel";
import { useAuthStore } from "@/store/authStore";
import type {
  CourseStatistic,
  DashboardStats,
  TimeStatistic,
} from "@/types/admin";
import { getApiErrorMessage } from "@/types/api";

export function useTotalsQuery() {
  return useQuery({
    queryKey: ["teach", "totals"],
    queryFn: async () => {
      const { data } = await axiosClient.get<DashboardStats>(
        "/statistic/dashboard"
      );
      return data;
    },
  });
}

/** The API counts in the time zone of the account, so a new one needs new numbers. */
function useSalesQueryKey(name: string, { year, month }: SalesPeriod) {
  const timeZone = useAuthStore((state) => state.user?.timezone);
  return ["teach", name, timeZone, year, month] as const;
}

/** The revenue of each month of the year, or of each day of the month. */
export function useRevenueQuery(period: SalesPeriod) {
  return useQuery({
    queryKey: useSalesQueryKey("revenue", period),
    queryFn: async () => {
      const { data } = await axiosClient.get<TimeStatistic[]>(
        "/statistic/time",
        { params: period }
      );
      return data.map(({ total }) => total);
    },
  });
}

export function useCourseSalesQuery(period: SalesPeriod) {
  return useQuery({
    queryKey: useSalesQueryKey("course-sales", period),
    queryFn: async () => {
      const { data } = await axiosClient.get<CourseStatistic[]>(
        "/statistic/course",
        { params: toDateRange(period) }
      );
      return data;
    },
  });
}

export type SalesReport = "revenue" | "courses";

export function useDownloadReportMutation(report: SalesReport) {
  const { apiErrors, sales } = useMessages();

  return useMutation({
    mutationFn: (period: SalesPeriod) =>
      report === "revenue"
        ? downloadExcel(
            "/statistic/time/export",
            { ...period },
            `revenue-${toPeriodCode(period)}.xlsx`
          )
        : downloadExcel(
            "/statistic/course/export",
            toDateRange(period),
            `courses-${toPeriodCode(period)}.xlsx`
          ),
    onError: (error) =>
      toast.error(getApiErrorMessage(error, sales.downloadFailed, apiErrors)),
  });
}
