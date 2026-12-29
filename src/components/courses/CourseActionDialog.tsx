import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  useCourseActionMutation,
  type CourseAction,
} from "@/hooks/useStaffCourseMutations";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";

interface CourseActionDialogProps {
  courseId: number;
  action: CourseAction;
  onClose: () => void;
  onDone?: () => void;
}

export function CourseActionDialog({
  courseId,
  action,
  onClose,
  onDone,
}: CourseActionDialogProps) {
  const { apiErrors, teach } = useMessages();
  const { mutate, error, isPending } = useCourseActionMutation();
  const texts = teach.actions[action];

  return (
    <ConfirmDialog
      open
      onOpenChange={onClose}
      title={texts.title}
      description={texts.text}
      confirmLabel={texts.confirm}
      destructive={action === "stopSelling" || action === "delete"}
      isPending={isPending}
      error={
        error ? getApiErrorMessage(error, teach.tryLater, apiErrors) : undefined
      }
      onConfirm={() =>
        mutate(
          { courseId, action },
          {
            onSuccess: () => {
              toast.success(texts.done);
              onClose();
              onDone?.();
            },
          }
        )
      }
    />
  );
}
