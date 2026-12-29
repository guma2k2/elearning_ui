import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useDeleteCategoryMutation } from "@/features/admin/api/categoriesApi";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { Category } from "@/types/category";

interface DeleteCategoryDialogProps {
  category: Category;
  onClose: () => void;
}

export function DeleteCategoryDialog({
  category,
  onClose,
}: DeleteCategoryDialogProps) {
  const { admin, apiErrors, teach } = useMessages();
  const { mutate, error, isPending } = useDeleteCategoryMutation(category.id);
  const texts = admin.categories.deletion;

  return (
    <ConfirmDialog
      open
      onOpenChange={onClose}
      title={texts.title(category.name)}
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
