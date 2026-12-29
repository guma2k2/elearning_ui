import type { FormEvent } from "react";
import { CopyableFacts } from "@/components/CopyableFacts";
import {
  DecisionDialog,
  DecisionHint,
} from "@/features/admin/components/payments/DecisionDialog";
import { getTransferFacts } from "@/features/admin/components/payments/transferFacts";
import { useTransferDecision } from "@/features/admin/components/payments/useTransferDecision";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import type { UnmatchedTransfer } from "@/types/payment";

interface PaidTwiceDialogProps {
  transfer: UnmatchedTransfer;
  onClose: () => void;
}

export function PaidTwiceDialog({ transfer, onClose }: PaidTwiceDialogProps) {
  const { admin } = useMessages();
  const texts = admin.payments.transfers;
  const { decide, error, isPending } = useTransferDecision(transfer, onClose);
  const submitOnce = useSubmitOnce(isPending);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submitOnce(() => decide({ decision: "CLOSE" }, texts.markedPaidBack));
  };

  return (
    <DecisionDialog
      title={texts.paidTwiceTitle}
      description={texts.paidTwiceText}
      submitLabel={texts.paidBack}
      isPending={isPending}
      error={error}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <CopyableFacts facts={getTransferFacts(transfer, admin)} />
      <DecisionHint>
        {transfer.provider === "VNPAY"
          ? texts.paidTwiceVnPay
          : texts.paidTwiceBank}
      </DecisionHint>
    </DecisionDialog>
  );
}
