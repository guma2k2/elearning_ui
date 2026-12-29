import { useBalanceQuery } from "@/features/teach/api/earningsApi";
import { EarningsPanel } from "@/features/teach/components/earnings/EarningsPanel";
import { useMessages } from "@/i18n/LanguageProvider";
import { formatCurrency } from "@/utils/format";

export function BalancePanel() {
  const { earnings } = useMessages();

  return (
    <EarningsPanel
      title={earnings.unpaid}
      query={useBalanceQuery()}
      loadFailed={earnings.balanceFailed}
    >
      {({ payableAmount, unpaidAmount }) => (
        <dl className="flex flex-wrap gap-x-10 gap-y-4 tabular-nums">
          <div>
            <dt className="text-muted-foreground">{earnings.finishedMonths}</dt>
            <dd className="text-2xl font-bold">
              {formatCurrency(payableAmount)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{earnings.thisMonth}</dt>
            <dd className="text-2xl font-bold">
              {formatCurrency(unpaidAmount - payableAmount)}
            </dd>
          </div>
        </dl>
      )}
    </EarningsPanel>
  );
}
