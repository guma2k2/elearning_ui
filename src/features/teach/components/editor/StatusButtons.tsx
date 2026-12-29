import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  useCourseActionMutation,
  type CourseAction,
} from "@/hooks/useStaffCourseMutations";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { AdminCourse } from "@/types/course";
import { COURSE_STATUS } from "@/utils/constants";

interface StatusButtonsProps {
  course: AdminCourse;
  isOwner: boolean;
  /** Says why the course can't be submitted yet, or returns true. */
  checkBeforeSubmit: () => boolean;
}

export function StatusButtons({
  course,
  isOwner,
  checkBeforeSubmit,
}: StatusButtonsProps) {
  const { apiErrors, teach } = useMessages();
  const actionMutation = useCourseActionMutation();
  const [action, setAction] = useState<CourseAction | null>(null);

  const ask = (nextAction: CourseAction) => {
    actionMutation.reset();
    setAction(nextAction);
  };

  const confirm = (confirmed: CourseAction) =>
    actionMutation.mutate(
      { courseId: course.id, action: confirmed },
      {
        onSuccess: () => {
          toast.success(teach.actions[confirmed].done);
          setAction(null);
        },
      }
    );

  return (
    <>
      {course.status === COURSE_STATUS.UNPUBLISHED && (
        <Button
          type="button"
          onClick={() => {
            if (checkBeforeSubmit()) ask("submit");
          }}
        >
          {teach.submitForReview}
        </Button>
      )}
      {isOwner && course.status === COURSE_STATUS.UNDER_REVIEW && (
        <Button type="button" variant="outline" onClick={() => ask("cancel")}>
          {teach.actions.cancel.confirm}
        </Button>
      )}
      {isOwner && course.status === COURSE_STATUS.PUBLISHED && (
        <Button
          type="button"
          variant="outline"
          onClick={() => ask("stopSelling")}
        >
          {teach.actions.stopSelling.confirm}
        </Button>
      )}
      {action && (
        <ConfirmDialog
          open
          onOpenChange={() => setAction(null)}
          title={teach.actions[action].title}
          description={teach.actions[action].text}
          confirmLabel={teach.actions[action].confirm}
          destructive={action === "stopSelling"}
          isPending={actionMutation.isPending}
          error={
            actionMutation.error
              ? getApiErrorMessage(
                  actionMutation.error,
                  teach.tryLater,
                  apiErrors
                )
              : undefined
          }
          onConfirm={() => confirm(action)}
        />
      )}
    </>
  );
}
