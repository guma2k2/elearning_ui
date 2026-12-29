import { toast } from "sonner";
import { ReasonDialog } from "@/components/ReasonDialog";
import { useRefuseCourseMutation } from "@/features/admin/api/coursesApi";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { AdminCourse } from "@/types/course";

interface RefuseCourseDialogProps {
  course: AdminCourse;
  /** The API has one request for both. */
  action: "refuse" | "takeOffSale";
  onClose: () => void;
}

export function RefuseCourseDialog({
  course,
  action,
  onClose,
}: RefuseCourseDialogProps) {
  const { admin, apiErrors, teach } = useMessages();
  const { mutate, error, isPending } = useRefuseCourseMutation(course.id);
  const submitOnce = useSubmitOnce(isPending);
  const texts = admin.courses[action];

  return (
    <ReasonDialog
      title={texts.title(course.title)}
      description={texts.text}
      submitLabel={texts.confirm}
      isPending={isPending}
      error={
        error ? getApiErrorMessage(error, teach.tryLater, apiErrors) : undefined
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
