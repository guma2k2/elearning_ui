import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  useAccountErrorMessage,
  useDeactivateMutation,
  type AccountArea,
  type Person,
} from "@/features/admin/api/peopleApi";
import { useMessages } from "@/i18n/LanguageProvider";

interface DeactivateDialogProps {
  area: AccountArea;
  person: Person;
  onClose: () => void;
}

export function DeactivateDialog({
  area,
  person,
  onClose,
}: DeactivateDialogProps) {
  const texts = useMessages().admin.people;
  const { mutate, error, isPending } = useDeactivateMutation(area, person.id);
  const getErrorMessage = useAccountErrorMessage();
  const name = `${person.firstName} ${person.lastName}`;

  return (
    <ConfirmDialog
      open
      onOpenChange={onClose}
      title={texts.deactivateTitle(name)}
      description={texts.deactivateText}
      confirmLabel={texts.deactivate}
      destructive
      isPending={isPending}
      error={error ? getErrorMessage(error) : undefined}
      onConfirm={() =>
        mutate(undefined, {
          onSuccess: () => {
            toast.success(texts.wasDeactivated(name));
            onClose();
          },
        })
      }
    />
  );
}
