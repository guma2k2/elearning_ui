"use client";

import { useRouter } from "next/navigation";
import { FilterChips } from "@/components/FilterChips";
import {
  usePaymentReviewCountQuery,
  useUnmatchedTransferCountQuery,
} from "@/features/admin/api/paymentsApi";
import { PaymentCheckList } from "@/features/admin/components/payments/PaymentCheckList";
import { TransferList } from "@/features/admin/components/payments/TransferList";
import {
  PAYMENT_VIEWS,
  paymentsRoute,
  type PaymentFilters,
} from "@/features/admin/paymentFilters";
import { useMessages } from "@/i18n/LanguageProvider";

export function PaymentsView({ filters }: { filters: PaymentFilters }) {
  const router = useRouter();
  const { admin } = useMessages();
  const { view, pageNum } = filters;
  const counts = {
    check: usePaymentReviewCountQuery().data?.totalElements,
    transfers: useUnmatchedTransferCountQuery().data?.totalElements,
  };

  return (
    <div className="flex flex-col gap-6 pb-8 text-sm">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">
          {admin.menu.payments}
        </h1>
        <p className="text-muted-foreground">{admin.payments.intros[view]}</p>
      </div>
      <FilterChips
        label={admin.show}
        options={PAYMENT_VIEWS.map((value) => ({
          value,
          label: admin.payments.views[value],
          count: counts[value],
        }))}
        value={view}
        onChange={(nextView) =>
          router.push(paymentsRoute({ view: nextView, pageNum: 0 }))
        }
      />
      {view === "check" ? (
        <PaymentCheckList pageNum={pageNum} />
      ) : (
        <TransferList pageNum={pageNum} />
      )}
    </div>
  );
}
