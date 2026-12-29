"use client";

import { DashboardTotals } from "@/components/sales/DashboardTotals";
import { SalesSection } from "@/components/sales/SalesSection";
import { WaitingList } from "@/features/admin/components/dashboard/WaitingList";
import { useMessages } from "@/i18n/LanguageProvider";

export function DashboardView() {
  const { admin } = useMessages();

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <h1 className="text-3xl font-bold tracking-tight">
        {admin.menu.dashboard}
      </h1>
      <WaitingList />
      <DashboardTotals />
      <SalesSection />
    </div>
  );
}
