import type { FormEvent } from "react";
import { toast } from "sonner";
import { CopyableFacts, type Fact } from "@/components/CopyableFacts";
import { useMarkRefundedMutation } from "@/features/admin/api/paymentsApi";
import {
  DecisionDialog,
  DecisionHint,
} from "@/features/admin/components/payments/DecisionDialog";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import type { PaymentRefund } from "@/types/payment";
import { formatCurrency } from "@/utils/format";

interface RefundDialogProps {
  refund: PaymentRefund;
  onClose: () => void;
}

export function RefundDialog({ refund, onClose }: RefundDialogProps) {
  const { orders, payments, refunds: texts } = useMessages().admin;
  const { mutate, error, isPending } = useMarkRefundedMutation(
    refund.paymentId
  );
  const submitOnce = useSubmitOnce(isPending);
  const { amount, bankTranNo, orderId, refundAmount, studentEmail } = refund;
  const sendBack = formatCurrency(refundAmount);

  const facts: Fact[] = [
    { name: payments.student, value: studentEmail, copy: studentEmail },
    { name: texts.amount, value: sendBack, copy: String(refundAmount) },
    { name: texts.paidWith, value: payments.methods[refund.method] },
  ];
  if (bankTranNo) {
    facts.push({
      name: payments.bankReference,
      value: bankTranNo,
      copy: bankTranNo,
    });
  }
  facts.push({ name: orders.id, value: orderId, copy: orderId });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submitOnce(() =>
      mutate(undefined, {
        onSuccess: () => {
          toast.success(texts.done(sendBack, studentEmail));
          onClose();
        },
      })
    );
  };

  return (
    <DecisionDialog
      title={texts.title(sendBack)}
      description={
        refundAmount < amount
          ? texts.partText(formatCurrency(amount))
          : texts.fullText
      }
      submitLabel={texts.confirm}
      isPending={isPending}
      error={error}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <CopyableFacts facts={facts} />
      <DecisionHint>
        {refund.method === "VNPAY" ? texts.helpVnPay : texts.helpBank}
      </DecisionHint>
    </DecisionDialog>
  );
}
