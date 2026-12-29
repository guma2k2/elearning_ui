"use client";

import { useRouter } from "next/navigation";
import { FilterChips } from "@/components/FilterChips";
import { useDuePayoutCountQuery } from "@/features/admin/api/payoutsApi";
import { DuePayouts } from "@/features/admin/components/payouts/DuePayouts";
import { PaidPayoutList } from "@/features/admin/components/payouts/PaidPayoutList";
import {
  PAYOUT_VIEWS,
  payoutsRoute,
  type PayoutFilters,
} from "@/features/admin/payoutFilters";
import { useMessages } from "@/i18n/LanguageProvider";

interface PayoutsViewProps {
  filters: PayoutFilters;
  months: readonly string[];
}

export function PayoutsView({ filters, months }: PayoutsViewProps) {
  const router = useRouter();
  const { admin } = useMessages();
  const { view, pageNum } = filters;
  const month = filters.month ?? months[0];
  const dueCount = useDuePayoutCountQuery(month).data?.totalElements;

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">
          {admin.menu.payouts}
        </h1>
        <p className="text-muted-foreground">{admin.payouts.intro}</p>
      </div>
      <FilterChips
        label={admin.show}
        options={PAYOUT_VIEWS.map((value) => ({
          value,
          label: admin.payouts.views[value],
          count: value === "due" ? dueCount : undefined,
        }))}
        value={view}
        onChange={(nextView) =>
          router.push(payoutsRoute({ ...filters, view: nextView, pageNum: 0 }))
        }
      />
      {view === "due" ? (
        <DuePayouts month={month} months={months} pageNum={pageNum} />
      ) : (
        <PaidPayoutList filters={filters} />
      )}
    </div>
  );
}
