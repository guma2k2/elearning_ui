import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  useAccountErrorMessage,
  useDeleteStaffMutation,
} from "@/features/admin/api/peopleApi";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminUser } from "@/types/admin";

interface DeleteStaffDialogProps {
  user: AdminUser;
  onClose: () => void;
}

export function DeleteStaffDialog({ user, onClose }: DeleteStaffDialogProps) {
  const texts = useMessages().admin.staff.deletion;
  const { mutate, error, isPending } = useDeleteStaffMutation(user.id);
  const getErrorMessage = useAccountErrorMessage();

  return (
    <ConfirmDialog
      open
      onOpenChange={onClose}
      title={texts.title(`${user.firstName} ${user.lastName}`)}
      description={texts.text}
      confirmLabel={texts.confirm}
      destructive
      isPending={isPending}
      error={error ? getErrorMessage(error) : undefined}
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
