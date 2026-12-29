"use client";

import type { ReactNode } from "react";
import type { Totals } from "@/features/commerce/totals";
import { useMessages } from "@/i18n/LanguageProvider";
import { formatCurrency } from "@/utils/format";

function Line({ label, amount }: { label: string; amount: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="min-w-0 break-words text-muted-foreground">{label}</dt>
      <dd className="shrink-0">{amount}</dd>
    </div>
  );
}

interface TotalPanelProps {
  totals: Totals;
  couponCode?: string;
  children: ReactNode;
}

/** The sums on the right. Lines without a discount are left out. */
export function TotalPanel({ totals, couponCode, children }: TotalPanelProps) {
  const messages = useMessages();

  return (
    <div className="flex flex-col gap-5 rounded-xl border bg-card p-6 shadow-sm lg:sticky lg:top-[88px]">
      <dl className="space-y-2.5 tabular-nums">
        <Line
          label={messages.common.originalPrice}
          amount={formatCurrency(totals.original)}
        />
        {totals.promotion > 0 && (
          <Line
            label={messages.totals.promotion}
            amount={`−${formatCurrency(totals.promotion)}`}
          />
        )}
        {couponCode && totals.coupon > 0 && (
          <Line
            label={messages.totals.coupon(couponCode)}
            amount={`−${formatCurrency(totals.coupon)}`}
          />
        )}
        <div className="flex items-baseline justify-between gap-4 border-t pt-3.5 font-bold">
          <dt className="text-base">{messages.totals.total}</dt>
          <dd className="text-2xl tracking-tight">
            {formatCurrency(totals.total)}
          </dd>
        </div>
      </dl>
      {children}
    </div>
  );
}

interface TotalBarProps {
  total: number;
  children: ReactNode;
}

/** Below 1024px. It is sticky and not fixed, so it stops above the footer. */
export function TotalBar({ total, children }: TotalBarProps) {
  const { totals } = useMessages();

  return (
    <div className="sticky bottom-0 z-30 -mx-4 -mb-12 flex items-center justify-between gap-4 border-t bg-background px-4 py-3 text-sm sm:-mx-6 sm:px-6 lg:hidden">
      <p className="flex flex-col tabular-nums">
        <span className="text-xs text-muted-foreground">{totals.total}</span>
        <strong className="text-lg leading-6">{formatCurrency(total)}</strong>
      </p>
      {children}
    </div>
  );
}
