import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormInput } from "@/components/Form";
import { FormRadioGroup } from "@/components/FormRadioGroup";
import { useFindOrderMutation } from "@/features/admin/api/ordersApi";
import { ConfirmOrderDialog } from "@/features/admin/components/payments/ConfirmOrderDialog";
import { CopyableFacts } from "@/components/CopyableFacts";
import {
  DecisionDialog,
  DecisionHint,
} from "@/features/admin/components/payments/DecisionDialog";
import { getTransferFacts } from "@/features/admin/components/payments/transferFacts";
import { useTransferDecision } from "@/features/admin/components/payments/useTransferDecision";
import {
  createTransferDecisionSchema,
  type TransferDecisionValues,
} from "@/features/admin/schemas/paymentSchemas";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminOrder } from "@/types/admin";
import { API_ERROR_CODES } from "@/types/api";
import type { UnmatchedTransfer } from "@/types/payment";
import { ORDER_STATUS } from "@/utils/constants";

interface AssignTransferDialogProps {
  transfer: UnmatchedTransfer;
  onClose: () => void;
}

export function AssignTransferDialog({
  transfer,
  onClose,
}: AssignTransferDialogProps) {
  const messages = useMessages();
  const { admin } = messages;
  const texts = admin.payments.transfers;
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const findOrder = useFindOrderMutation();
  const { decide, error, isPending, reset } = useTransferDecision(
    transfer,
    onClose
  );
  const isBusy = findOrder.isPending || isPending;
  const submitOnce = useSubmitOnce(isBusy);
  const { control, handleSubmit, setError } = useForm<TransferDecisionValues>({
    resolver: zodResolver(createTransferDecisionSchema(messages)),
    defaultValues: { orderId: transfer.orderId ?? "" },
  });
  const isAssigning = useWatch({ control, name: "decision" }) === "ASSIGN";

  const goBack = () => {
    reset();
    setOrder(null);
  };

  const refuseOrder = (message: string) => setError("orderId", { message });

  const showOrder = (orderId: string) =>
    findOrder.mutate(orderId, {
      onSuccess: (found) => {
        if (!found) {
          refuseOrder(texts.noOrder);
        } else if (found.status === ORDER_STATUS.SUCCESS) {
          refuseOrder(texts.orderPaid);
        } else {
          setOrder(found);
        }
      },
    });

  const save = ({ decision, orderId }: TransferDecisionValues) => {
    if (decision === "ASSIGN") {
      reset();
      showOrder(orderId);
    } else {
      findOrder.reset();
      decide({ decision }, texts.closed);
    }
  };

  if (order) {
    const isRightAmount = order.totalPrice === transfer.amount;
    return (
      <ConfirmOrderDialog
        order={order}
        transferAmount={transfer.amount}
        isPending={isPending}
        error={error}
        onConfirm={() =>
          submitOnce(() =>
            decide(
              { decision: "ASSIGN", orderId: order.id },
              isRightAmount ? texts.assigned : texts.assignedToCheck,
              (code) => {
                if (code === API_ERROR_CODES.PAYMENT_ALREADY_PROCESSED) {
                  goBack();
                  refuseOrder(texts.orderPaid);
                }
              }
            )
          )
        }
        onBack={goBack}
        onClose={onClose}
      />
    );
  }

  return (
    <DecisionDialog
      title={texts.title}
      description={texts.text(texts.reasons[transfer.reason])}
      submitLabel={isAssigning ? texts.showOrder : admin.payments.save}
      isPending={isBusy}
      error={findOrder.error ?? error}
      onSubmit={handleSubmit((values) => submitOnce(() => save(values)))}
      onClose={onClose}
    >
      <CopyableFacts facts={getTransferFacts(transfer, admin)} />
      <DecisionHint>
        {transfer.reason === "NO_CODE" ? texts.helpNoCode : texts.helpFailed}
      </DecisionHint>
      <FormRadioGroup
        control={control}
        name="decision"
        label={admin.payments.decision}
        cards
        options={[
          {
            value: "ASSIGN",
            label: texts.assign,
            description: texts.assignHint,
          },
          { value: "CLOSE", label: texts.close, description: texts.closeHint },
        ]}
      />
      {isAssigning && (
        <FormInput
          control={control}
          name="orderId"
          label={admin.orders.id}
          description={texts.orderIdHint}
          autoComplete="off"
        />
      )}
    </DecisionDialog>
  );
}
