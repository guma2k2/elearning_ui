import { Alert } from "@/components/ui/Alert";
import { isSameAccount } from "@/features/admin/api/payoutsApi";
import { useMessages } from "@/i18n/LanguageProvider";
import type { DuePayout } from "@/types/payout";
import { formatCurrency } from "@/utils/format";

interface PayoutChangesProps {
  before: DuePayout;
  now: DuePayout;
}

/** What changed while the dialog was open. The transfer may already be done. */
export function PayoutChanges({ before, now }: PayoutChangesProps) {
  const { admin, apiErrors } = useMessages();
  const { dialog: texts } = admin.payouts;

  const describeAccount = ({ account }: DuePayout) =>
    account
      ? `${account.bankName}, ${account.accountNumber}, ${account.accountName}`
      : admin.payouts.noAccount;

  const changes = [];
  if (!isSameAccount(before, now)) {
    changes.push({
      title: now.account
        ? texts.accountChanged
        : apiErrors.payout_account_missing,
      text: now.account && texts.accountChangedText,
      before: describeAccount(before),
      now: describeAccount(now),
    });
  }
  if (before.amount !== now.amount) {
    changes.push({
      title: texts.amountChanged,
      text: texts.amountChangedText,
      before: formatCurrency(before.amount),
      now: formatCurrency(now.amount),
    });
  }

  return changes.map((change) => (
    <Alert key={change.title} variant="warning" title={change.title}>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 [overflow-wrap:anywhere]">
        <dt>{texts.before}</dt>
        <dd>{change.before}</dd>
        <dt>{texts.now}</dt>
        <dd className="font-semibold">{change.now}</dd>
      </dl>
      {change.text && <p className="mt-2">{change.text}</p>}
    </Alert>
  ));
}
