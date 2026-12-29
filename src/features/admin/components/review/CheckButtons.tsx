import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { useApproveCourseMutation } from "@/features/admin/api/coursesApi";
import { RefuseCourseDialog } from "@/features/admin/components/courses/RefuseCourseDialog";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import type { AdminCourse } from "@/types/course";
import { cn } from "@/utils/cn";
import { adminCourseEditRoute } from "@/utils/constants";
import { getCourseStage, wasEditedAfterReview } from "@/utils/courseStatus";

interface CheckButtonsProps {
  course: AdminCourse;
  approveMutation: ReturnType<typeof useApproveCourseMutation>;
  /** A newer version exists, so this one can't be approved. */
  isOutdated: boolean;
  className?: string;
}

export function CheckButtons({
  course,
  approveMutation,
  isOutdated,
  className,
}: CheckButtonsProps) {
  const { admin, apiErrors, teach } = useMessages();
  const { check } = admin;
  const [dialog, setDialog] = useState<
    "approve" | "refuse" | "takeOffSale" | null
  >(null);
  const stage = getCourseStage(course);
  const isInReview = stage === "inReview";
  const isOnSale = stage === "onSale";
  const { error, isPending } = approveMutation;

  const getMessage = (reason: Error) =>
    getApiErrorMessage(reason, teach.tryLater, apiErrors);

  const approve = () =>
    approveMutation.mutate(course.contentUpdatedAt, {
      onSuccess: () => {
        toast.success(isOnSale ? check.markedAsChecked : check.approved);
        setDialog(null);
      },
      onError: (reason) => {
        const code = getApiErrorCode(reason);
        if (code === API_ERROR_CODES.COURSE_CONTENT_CHANGED) {
          setDialog(null);
        } else if (
          isOnSale ||
          code === API_ERROR_CODES.INVALID_COURSE_STATUS
        ) {
          setDialog(null);
          toast.error(getMessage(reason));
        }
      },
    });

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {!isInReview && (
        <Button variant="outline" asChild>
          <Link href={adminCourseEditRoute(course.id)}>{teach.edit}</Link>
        </Button>
      )}
      {isInReview && (
        <>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => setDialog("refuse")}
          >
            {admin.courses.refuse.confirm}
          </Button>
          <Button
            type="button"
            disabled={isPending || isOutdated}
            onClick={() => {
              approveMutation.reset();
              setDialog("approve");
            }}
          >
            <Check className="h-4 w-4" aria-hidden />
            {check.approve}
          </Button>
        </>
      )}
      {isOnSale && (
        <>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => setDialog("takeOffSale")}
          >
            {admin.courses.takeOffSale.confirm}
          </Button>
          {wasEditedAfterReview(course) && (
            <Button
              type="button"
              disabled={isPending || isOutdated}
              onClick={approve}
            >
              <Check className="h-4 w-4" aria-hidden />
              {check.markAsChecked}
            </Button>
          )}
        </>
      )}

      {dialog === "approve" && (
        <ConfirmDialog
          open
          onOpenChange={() => setDialog(null)}
          title={check.approveTitle}
          description={check.approveText}
          confirmLabel={check.approve}
          isPending={isPending}
          error={error ? getMessage(error) : undefined}
          onConfirm={approve}
        />
      )}
      {(dialog === "refuse" || dialog === "takeOffSale") && (
        <RefuseCourseDialog
          course={course}
          action={dialog}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
