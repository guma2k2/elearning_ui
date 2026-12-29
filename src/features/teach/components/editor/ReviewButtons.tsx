import { useState } from "react";
import { toast } from "sonner";
import { ReasonDialog } from "@/components/ReasonDialog";
import { Button } from "@/components/ui/Button";
import { useReviewMutation } from "@/features/teach/api/editorApi";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { AdminCourse } from "@/types/course";
import { COURSE_STATUS } from "@/utils/constants";

interface ReviewButtonsProps {
  course: AdminCourse;
  canApprove: boolean;
}

/** For admins, while a course is in review or on sale. */
export function ReviewButtons({ course, canApprove }: ReviewButtonsProps) {
  const { apiErrors, editor, teach } = useMessages();
  const reviewMutation = useReviewMutation(course.id);
  const submitOnce = useSubmitOnce(reviewMutation.isPending);
  const [isRefusing, setIsRefusing] = useState(false);
  const isOnSale = course.status === COURSE_STATUS.PUBLISHED;

  const getMessage = (error: Error) =>
    getApiErrorMessage(error, teach.tryLater, apiErrors);

  const approve = () =>
    submitOnce(() =>
      reviewMutation.mutate(
        { type: "approve", contentUpdatedAt: course.contentUpdatedAt },
        {
          onSuccess: () =>
            toast.success(isOnSale ? editor.markedAsChecked : editor.approved),
          onError: (error) => toast.error(getMessage(error)),
        }
      )
    );

  const refuse = (reason: string) =>
    submitOnce(() =>
      reviewMutation.mutate(
        { type: "refuse", reason },
        {
          onSuccess: () => {
            toast.success(isOnSale ? editor.takenDown : editor.refused);
            setIsRefusing(false);
          },
        }
      )
    );

  return (
    <>
      <Button
        type="button"
        variant="destructive"
        disabled={reviewMutation.isPending}
        onClick={() => {
          reviewMutation.reset();
          setIsRefusing(true);
        }}
      >
        {isOnSale ? editor.takeDown : editor.refuse}
      </Button>
      {canApprove && (
        <Button
          type="button"
          disabled={reviewMutation.isPending}
          onClick={approve}
        >
          {isOnSale ? editor.markAsChecked : editor.approve}
        </Button>
      )}
      {isRefusing && (
        <ReasonDialog
          title={isOnSale ? editor.takeDownTitle : editor.refuseTitle}
          description={editor.reasonText}
          submitLabel={isOnSale ? editor.takeDown : editor.refuse}
          isPending={reviewMutation.isPending}
          error={
            reviewMutation.error ? getMessage(reviewMutation.error) : undefined
          }
          onSubmit={refuse}
          onClose={() => setIsRefusing(false)}
        />
      )}
    </>
  );
}
