import { toast } from "sonner";
import { ReasonDialog } from "@/components/ReasonDialog";
import { useCancelOrderMutation } from "@/features/admin/api/ordersApi";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";

interface CancelOrderDialogProps {
  orderId: string;
  onClose: () => void;
}

export function CancelOrderDialog({
  orderId,
  onClose,
}: CancelOrderDialogProps) {
  const { admin, apiErrors, teach } = useMessages();
  const { mutate, error, isPending } = useCancelOrderMutation(orderId);
  const submitOnce = useSubmitOnce(isPending);
  const texts = admin.orders.cancel;

  return (
    <ReasonDialog
      title={texts.title}
      description={texts.text}
      submitLabel={texts.confirm}
      isPending={isPending}
      error={
        error
          ? getApiErrorMessage(error, teach.tryLater, apiErrors)
          : undefined
      }
      onSubmit={(reason) =>
        submitOnce(() =>
          mutate(reason, {
            onSuccess: () => {
              toast.success(texts.done);
              onClose();
            },
          })
        )
      }
      onClose={onClose}
    />
  );
}
