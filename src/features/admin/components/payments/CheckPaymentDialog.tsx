import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { FormRadioGroup } from "@/components/FormRadioGroup";
import { useDecideReviewMutation } from "@/features/admin/api/paymentsApi";
import { CopyableFacts } from "@/components/CopyableFacts";
import {
  DecisionDialog,
  DecisionHint,
} from "@/features/admin/components/payments/DecisionDialog";
import {
  createReviewDecisionSchema,
  type ReviewDecisionValues,
} from "@/features/admin/schemas/paymentSchemas";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import type { PaymentReview } from "@/types/payment";
import { formatCurrency } from "@/utils/format";

interface CheckPaymentDialogProps {
  payment: PaymentReview;
  onClose: () => void;
}

export function CheckPaymentDialog({
  payment,
  onClose,
}: CheckPaymentDialogProps) {
  const messages = useMessages();
  const { orders, payments } = messages.admin;
  const texts = payments.check;
  const { mutate, error, isPending } = useDecideReviewMutation(
    payment.paymentId
  );
  const submitOnce = useSubmitOnce(isPending);
  const { control, handleSubmit } = useForm<ReviewDecisionValues>({
    resolver: zodResolver(createReviewDecisionSchema(messages)),
  });

  const { amount, bankTranNo, orderId, receivedAmount, studentEmail, txnRef } =
    payment;
  const isVnPay = payment.method === "VNPAY";
  const isTooMuch = receivedAmount !== null && receivedAmount > amount;

  const getFacts = () => {
    const facts = [
      { name: payments.student, value: studentEmail, copy: studentEmail },
      { name: payments.orderAmount, value: formatCurrency(amount) },
    ];
    if (receivedAmount !== null) {
      const getText = isTooMuch ? texts.tooMuch : texts.tooLittle;
      facts.push({
        name: payments.arrived,
        value: getText(
          formatCurrency(receivedAmount),
          formatCurrency(Math.abs(receivedAmount - amount))
        ),
      });
    }
    if (isVnPay) {
      facts.push({
        name: payments.transactionCode,
        value: txnRef,
        copy: txnRef,
      });
    }
    if (bankTranNo) {
      facts.push({
        name: payments.bankReference,
        value: bankTranNo,
        copy: bankTranNo,
      });
    }
    return [...facts, { name: orders.id, value: orderId, copy: orderId }];
  };

  const getHelp = () => {
    if (isTooMuch) {
      return texts.helpTooMuch(formatCurrency(receivedAmount - amount));
    }
    return isVnPay ? texts.helpVnPay : texts.helpTooLittle;
  };

  const save = ({ decision }: ReviewDecisionValues) =>
    mutate(decision, {
      onSuccess: () => {
        toast.success(
          decision === "ACCEPT" ? texts.accepted(studentEmail) : texts.closed
        );
        onClose();
      },
      onError: (reason) => {
        if (getApiErrorCode(reason) !== API_ERROR_CODES.PAYMENT_NOT_IN_REVIEW) {
          return;
        }
        toast.info(payments.alreadyHandled);
        onClose();
      },
    });

  return (
    <DecisionDialog
      title={texts.title}
      description={texts.text(texts.reasons[payment.reason])}
      submitLabel={payments.save}
      isPending={isPending}
      error={error}
      onSubmit={handleSubmit((values) => submitOnce(() => save(values)))}
      onClose={onClose}
    >
      <CopyableFacts facts={getFacts()} />
      <DecisionHint>{getHelp()}</DecisionHint>
      <FormRadioGroup
        control={control}
        name="decision"
        label={payments.decision}
        cards
        options={[
          {
            value: "ACCEPT",
            label: texts.accept,
            description: texts.acceptHint,
          },
          { value: "CLOSE", label: texts.close, description: texts.closeHint },
        ]}
      />
    </DecisionDialog>
  );
}
