"use client";

import { useRouter } from "next/navigation";
import { FilterChips } from "@/components/FilterChips";
import { BalancePanel } from "@/features/teach/components/earnings/BalancePanel";
import { BankAccountPanel } from "@/features/teach/components/earnings/BankAccountPanel";
import { EarningList } from "@/features/teach/components/earnings/EarningList";
import { PayoutList } from "@/features/teach/components/earnings/PayoutList";
import {
  EARNINGS_VIEWS,
  earningsRoute,
  type EarningsFilters,
} from "@/features/teach/earningsFilters";
import { useMessages } from "@/i18n/LanguageProvider";

export function EarningsView({ filters }: { filters: EarningsFilters }) {
  const router = useRouter();
  const { admin, earnings } = useMessages();
  const { view, pageNum } = filters;

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">{earnings.title}</h1>
        <p className="text-muted-foreground">{earnings.intro}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <BalancePanel />
        <BankAccountPanel />
      </div>
      <FilterChips
        label={admin.show}
        options={EARNINGS_VIEWS.map((value) => ({
          value,
          label: earnings.views[value],
        }))}
        value={view}
        onChange={(nextView) =>
          router.push(earningsRoute({ view: nextView, pageNum: 0 }))
        }
      />
      {view === "sales" ? (
        <EarningList pageNum={pageNum} />
      ) : (
        <PayoutList pageNum={pageNum} />
      )}
    </div>
  );
}
