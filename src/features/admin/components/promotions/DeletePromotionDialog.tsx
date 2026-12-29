import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useDeletePromotionMutation } from "@/features/admin/api/promotionsApi";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Promotion } from "@/types/admin";
import { getApiErrorMessage } from "@/types/api";

interface DeletePromotionDialogProps {
  promotion: Promotion;
  onClose: () => void;
}

export function DeletePromotionDialog({
  promotion,
  onClose,
}: DeletePromotionDialogProps) {
  const { admin, apiErrors, teach } = useMessages();
  const { mutate, error, isPending } = useDeletePromotionMutation(promotion.id);
  const texts = admin.promotions.deletion;

  return (
    <ConfirmDialog
      open
      onOpenChange={onClose}
      title={texts.title(promotion.name)}
      description={texts.text}
      confirmLabel={texts.confirm}
      destructive
      isPending={isPending}
      error={
        error ? getApiErrorMessage(error, teach.tryLater, apiErrors) : undefined
      }
      onConfirm={() =>
        mutate(undefined, {
          onSuccess: () => {
            toast.success(texts.done);
            onClose();
          },
        })
      }
    />
  );
}
