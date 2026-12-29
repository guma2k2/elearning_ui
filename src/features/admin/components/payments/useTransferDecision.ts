import { toast } from "sonner";
import { useDecideTransferMutation } from "@/features/admin/api/paymentsApi";
import { useMessages } from "@/i18n/LanguageProvider";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import type { TransferDecision, UnmatchedTransfer } from "@/types/payment";

/** Sends a decision, and closes the dialog also when someone else was faster. */
export function useTransferDecision(
  transfer: UnmatchedTransfer,
  onClose: () => void
) {
  const { payments } = useMessages().admin;
  const { mutate, ...mutation } = useDecideTransferMutation(transfer.id);

  const decide = (
    decision: TransferDecision,
    doneText: string,
    onRefused?: (code: string | undefined) => void
  ) =>
    mutate(decision, {
      onSuccess: () => {
        toast.success(doneText);
        onClose();
      },
      onError: (error) => {
        const code = getApiErrorCode(error);
        if (code === API_ERROR_CODES.TRANSACTION_NOT_FOUND) {
          toast.info(payments.alreadyHandled);
          onClose();
        } else {
          onRefused?.(code);
        }
      },
    });

  return { ...mutation, decide };
}
