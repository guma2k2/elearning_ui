"use client";

import { DashboardTotals } from "@/components/sales/DashboardTotals";
import { SalesSection } from "@/components/sales/SalesSection";
import { useMessages } from "@/i18n/LanguageProvider";

export function TeachDashboardView() {
  const { teach } = useMessages();

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <h1 className="text-3xl font-bold tracking-tight">{teach.dashboard}</h1>
      <DashboardTotals />
      <SalesSection />
    </div>
  );
}
