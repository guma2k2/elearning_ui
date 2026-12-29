import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { CopyableFacts, type Fact } from "@/components/CopyableFacts";
import { FormInput } from "@/components/Form";
import { Alert } from "@/components/ui/Alert";
import {
  isSameAccount,
  useMarkPaidMutation,
} from "@/features/admin/api/payoutsApi";
import {
  DecisionDialog,
  DecisionHint,
} from "@/features/admin/components/payments/DecisionDialog";
import { PayoutChanges } from "@/features/admin/components/payouts/PayoutChanges";
import { createPayoutSchema } from "@/features/admin/schemas/payoutSchema";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import type { DuePayout } from "@/types/payout";
import { formatCurrency, formatMonth } from "@/utils/format";

interface PayDialogProps {
  /** What the admin sees first and uses for the transfer. */
  opened: DuePayout;
  month: string;
  onClose: () => void;
}

export function PayDialog({ opened, month, onClose }: PayDialogProps) {
  const messages = useMessages();
  const { payouts } = messages.admin;
  const texts = payouts.dialog;
  // Newer than the opened one after a change.
  const [due, setDue] = useState(opened);
  const { mutate, data, error, isPending } = useMarkPaidMutation(month);
  const submitOnce = useSubmitOnce(isPending);
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(createPayoutSchema(messages)),
    defaultValues: { reference: "" },
  });
  const { account, amount, fullName } = due;
  const shownAmount = formatCurrency(amount);

  const facts: Fact[] = [
    { name: payouts.amount, value: shownAmount, copy: String(amount) },
  ];
  if (account) {
    const { accountName, accountNumber, bankName } = account;
    facts.push(
      { name: payouts.bank, value: bankName },
      {
        name: payouts.accountNumber,
        value: accountNumber,
        copy: accountNumber,
      },
      { name: payouts.accountName, value: accountName, copy: accountName }
    );
  }

  const markPaid = ({ reference }: { reference: string }) =>
    submitOnce(() =>
      mutate(
        { seen: due, reference },
        {
          onSuccess: (result) => {
            if (result.status === "changed") {
              setDue(result.due);
            } else if (result.status === "paid") {
              toast.success(texts.done(shownAmount, fullName));
              onClose();
            } else if (result.status === "nothingToPay") {
              toast.info(texts.alreadyPaid(fullName));
              onClose();
            }
          },
        }
      )
    );

  return (
    <DecisionDialog
      title={payouts.due.payTo(fullName)}
      description={texts.text(due.earningCount, formatMonth(month, messages.sales))}
      submitLabel={
        !account || isSameAccount(due, opened)
          ? texts.confirm
          : texts.confirmAnyway
      }
      isPending={isPending}
      error={error}
      onSubmit={handleSubmit(markPaid)}
      onClose={onClose}
    >
      <PayoutChanges before={opened} now={due} />
      <CopyableFacts facts={facts} />
      <DecisionHint>{texts.hint}</DecisionHint>
      <FormInput
        control={control}
        name="reference"
        label={texts.reference}
        description={texts.referenceHint}
        autoComplete="off"
      />
      {(data?.status === "checkFailed" || data?.status === "noAnswer") && (
        <Alert variant="destructive" title={texts[data.status]} />
      )}
    </DecisionDialog>
  );
}
