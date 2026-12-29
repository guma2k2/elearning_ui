import Link from "next/link";
import { ArrowLeft, Pencil, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  useApproveCourseMutation,
  useCheckedCourseQuery,
} from "@/features/admin/api/coursesApi";
import { CheckButtons } from "@/features/admin/components/review/CheckButtons";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import { API_ERROR_CODES, getApiErrorCode } from "@/types/api";
import type { AdminCourse } from "@/types/course";
import { ADMIN_ROUTES } from "@/utils/constants";
import {
  STAGE_BADGES,
  getCourseStage,
  wasEditedAfterReview,
} from "@/utils/courseStatus";

interface CheckHeadProps {
  course: AdminCourse;
  itemCount: number;
  /** On phones an open item has the page for itself. */
  isItemOpen: boolean;
}

export function CheckHead({ course, itemCount, isItemOpen }: CheckHeadProps) {
  const { admin, teach } = useMessages();
  const { check } = admin;
  const { formatDateTime } = useDateFormat();
  const { refetch, isFetching } = useCheckedCourseQuery(course.id);
  const approveMutation = useApproveCourseMutation(course.id);
  const stage = getCourseStage(course);
  const { contentUpdatedAt, reviewedAt, reason } = course;

  const isOutdated =
    getApiErrorCode(approveMutation.error) ===
      API_ERROR_CODES.COURSE_CONTENT_CHANGED &&
    approveMutation.variables === contentUpdatedAt;

  const loadNewVersion = async () => {
    const { isError } = await refetch();
    if (isError) {
      toast.error(teach.tryLater);
    } else {
      toast.success(check.newVersionLoaded);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <Link
        href={ADMIN_ROUTES.COURSES}
        className="inline-flex min-h-7 items-center gap-1.5 self-start rounded-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {admin.menu.courses}
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="min-w-0 break-words text-2xl font-bold tracking-tight">
              {course.title}
            </h1>
            <Badge variant={STAGE_BADGES[stage]} className="whitespace-nowrap">
              {teach.stages[stage]}
            </Badge>
          </div>
          <p className="tabular-nums text-muted-foreground">
            {check.facts(
              course.createdBy,
              course.sections.length,
              itemCount,
              formatDateTime(contentUpdatedAt ?? course.updatedAt)
            )}
          </p>
        </div>
        <CheckButtons
          course={course}
          approveMutation={approveMutation}
          isOutdated={isOutdated}
          className={isItemOpen ? "max-lg:hidden" : undefined}
        />
      </div>

      {isOutdated && (
        <Alert
          variant="warning"
          title={check.changedTitle}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isFetching}
              onClick={loadNewVersion}
            >
              {check.loadNewVersion}
            </Button>
          }
        >
          {check.changedText}
        </Alert>
      )}
      {reason && (
        <p className="flex items-start gap-2 text-warning-subtle-foreground">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span className="min-w-0 whitespace-pre-line break-words">
            {check.lastReason(reason)}
          </span>
        </p>
      )}
      {stage === "onSale" &&
        contentUpdatedAt &&
        wasEditedAfterReview(course) && (
          <p className="flex items-start gap-2 tabular-nums text-warning-subtle-foreground">
            <Pencil className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {reviewedAt
              ? check.editedAfterCheck(
                  formatDateTime(contentUpdatedAt),
                  formatDateTime(reviewedAt)
                )
              : check.neverChecked}
          </p>
        )}
    </div>
  );
}
