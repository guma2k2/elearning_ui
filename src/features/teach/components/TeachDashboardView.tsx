"use client";

import Link from "next/link";
import { DashboardTotals } from "@/components/sales/DashboardTotals";
import { SalesSection } from "@/components/sales/SalesSection";
import { useMessages } from "@/i18n/LanguageProvider";
import { ADMIN_ROUTES } from "@/utils/constants";

export function TeachDashboardView() {
  const { teach } = useMessages();

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <h1 className="text-3xl font-bold tracking-tight">{teach.dashboard}</h1>
      <DashboardTotals />
      <SalesSection
        note={
          <p className="text-muted-foreground">
            {teach.salesNote}{" "}
            <Link
              href={ADMIN_ROUTES.EARNINGS}
              className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {teach.salesNoteLink}
            </Link>
          </p>
        }
      />
    </div>
  );
}
