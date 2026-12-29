import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  useAccountErrorMessage,
  useRemoveTwoStepMutation,
  type AccountArea,
  type Person,
} from "@/features/admin/api/peopleApi";
import { useMessages } from "@/i18n/LanguageProvider";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";

interface RemoveTwoStepDialogProps {
  area: AccountArea;
  person: Person;
  onClose: () => void;
}

export function RemoveTwoStepDialog({
  area,
  person,
  onClose,
}: RemoveTwoStepDialogProps) {
  const texts = useMessages().admin.people.twoStep;
  const { mutate, error, isPending } = useRemoveTwoStepMutation(
    area,
    person.id
  );
  const getErrorMessage = useAccountErrorMessage();
  const name = `${person.firstName} ${person.lastName}`;

  return (
    <ConfirmDialog
      open
      onOpenChange={onClose}
      title={texts.title(name)}
      description={texts.text}
      confirmLabel={texts.confirm}
      destructive
      isPending={isPending}
      error={error ? getErrorMessage(error) : undefined}
      onConfirm={() =>
        mutate(undefined, {
          onSuccess: () => {
            toast.success(texts.removed(name));
            onClose();
          },
          onError: (reason) => {
            if (getApiErrorCode(reason) !== API_ERROR_CODES.MFA_NOT_ENABLED) {
              return;
            }
            toast.info(texts.alreadyOff(name));
            onClose();
          },
        })
      }
    />
  );
}
