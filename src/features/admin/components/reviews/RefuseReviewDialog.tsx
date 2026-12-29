import { toast } from "sonner";
import { ReasonDialog } from "@/components/ReasonDialog";
import { useRefuseReviewMutation } from "@/features/admin/api/reviewsApi";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { AdminReview } from "@/types/review";
import { REVIEW_STATUS } from "@/utils/constants";

interface RefuseReviewDialogProps {
  review: AdminReview;
  onClose: () => void;
}

export function RefuseReviewDialog({
  review,
  onClose,
}: RefuseReviewDialogProps) {
  const { admin, apiErrors, teach } = useMessages();
  const { mutate, error, isPending } = useRefuseReviewMutation(review.id);
  const submitOnce = useSubmitOnce(isPending);
  const texts =
    review.status === REVIEW_STATUS.PUBLISHED
      ? admin.reviews.hide
      : admin.reviews.refuse;

  return (
    <ReasonDialog
      title={texts.title}
      description={admin.reviews.refuseText}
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
