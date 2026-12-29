import { toast } from "sonner";
import { ReasonDialog } from "@/components/ReasonDialog";
import { useTakeOffSaleMutation } from "@/features/admin/api/coursesApi";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { AdminCourse } from "@/types/course";

interface TakeOffSaleDialogProps {
  course: AdminCourse;
  onClose: () => void;
}

export function TakeOffSaleDialog({ course, onClose }: TakeOffSaleDialogProps) {
  const { admin, apiErrors, teach } = useMessages();
  const { mutate, error, isPending } = useTakeOffSaleMutation(course.id);
  const submitOnce = useSubmitOnce(isPending);

  return (
    <ReasonDialog
      title={admin.courses.takeOffSaleTitle(course.title)}
      description={admin.courses.takeOffSaleText}
      submitLabel={admin.courses.takeOffSale}
      isPending={isPending}
      error={
        error ? getApiErrorMessage(error, teach.tryLater, apiErrors) : undefined
      }
      onSubmit={(reason) =>
        submitOnce(() =>
          mutate(reason, {
            onSuccess: () => {
              toast.success(admin.courses.takenOffSale);
              onClose();
            },
          })
        )
      }
      onClose={onClose}
    />
  );
}
