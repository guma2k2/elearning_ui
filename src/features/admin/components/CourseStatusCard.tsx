"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { useCourseActionMutation } from "@/features/admin/api/adminApi";
import { ReasonDialog } from "@/features/admin/components/ReasonDialog";
import { useAuthStore } from "@/store/authStore";
import type { AdminCourse } from "@/types/course";
import {
  COURSE_STATUS,
  COURSE_STATUSES,
  ROLES,
  courseLearningRoute,
} from "@/utils/constants";

function wasEditedAfterReview({
  contentUpdatedAt,
  reviewedAt,
}: AdminCourse): boolean {
  if (!contentUpdatedAt) return false;
  return !reviewedAt || new Date(contentUpdatedAt) > new Date(reviewedAt);
}

export function CourseStatusCard({ course }: { course: AdminCourse }) {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === ROLES.ADMIN;
  const isOwner = user?.id === course.user?.id;
  const actionMutation = useCourseActionMutation(course.id);
  const [dialog, setDialog] = useState<"refuse" | "stopSelling" | null>(null);
  const closeDialog = () => setDialog(null);

  const isUnderReview = course.status === COURSE_STATUS.UNDER_REVIEW;
  const isPublished = course.status === COURSE_STATUS.PUBLISHED;
  const canApprove =
    isAdmin &&
    (isUnderReview || (isPublished && wasEditedAfterReview(course)));

  return (
    <Card className="max-w-4xl">
      <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="space-y-1.5">
          <Badge variant="outline">
            {COURSE_STATUSES.find(({ value }) => value === course.status)
              ?.label ?? course.status}
          </Badge>
          {isUnderReview && (
            <p className="text-sm text-muted-foreground">
              This course is under review, so it cannot be edited.
              {isOwner && " Cancel the submission to change it."}
            </p>
          )}
          {isPublished && canApprove && (
            <p className="text-sm text-muted-foreground">
              This course was edited after the last review.
            </p>
          )}
          {course.status === COURSE_STATUS.UNPUBLISHED && course.reason && (
            <p className="whitespace-pre-line text-sm">
              <strong>Reason of the last review:</strong> {course.reason}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            {/* In a new tab, so that coming back does not load a newer version to approve. */}
            <Link
              href={courseLearningRoute(course.slug)}
              target="_blank"
              prefetch={false}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View lessons
            </Link>
          </Button>
          {course.status === COURSE_STATUS.UNPUBLISHED && (
            <Button
              type="button"
              size="sm"
              disabled={actionMutation.isPending}
              onClick={() => actionMutation.mutate({ type: "submit" })}
            >
              Submit for review
            </Button>
          )}
          {isOwner && isUnderReview && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={actionMutation.isPending}
              onClick={() => actionMutation.mutate({ type: "unpublish" })}
            >
              Cancel submission
            </Button>
          )}
          {isOwner && isPublished && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={actionMutation.isPending}
              onClick={() => setDialog("stopSelling")}
            >
              Stop selling
            </Button>
          )}
          {isAdmin && (isUnderReview || isPublished) && (
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={actionMutation.isPending}
              onClick={() => setDialog("refuse")}
            >
              {isPublished ? "Take down" : "Refuse"}
            </Button>
          )}
          {canApprove && (
            <Button
              type="button"
              size="sm"
              disabled={actionMutation.isPending}
              onClick={() =>
                actionMutation.mutate({
                  type: "approve",
                  contentUpdatedAt: course.contentUpdatedAt,
                })
              }
            >
              {isPublished ? "Mark as checked" : "Approve"}
            </Button>
          )}
        </div>
      </CardContent>

      {dialog === "refuse" && (
        <ReasonDialog
          title={isPublished ? "Take down course" : "Refuse course"}
          description="The instructor sees this reason."
          submitLabel={isPublished ? "Take down" : "Refuse"}
          isPending={actionMutation.isPending}
          onSubmit={(reason) =>
            actionMutation.mutate(
              { type: "refuse", reason },
              { onSuccess: closeDialog }
            )
          }
          onClose={closeDialog}
        />
      )}
      {dialog === "stopSelling" && (
        <Dialog open onOpenChange={closeDialog}>
          <DialogHeader>
            <DialogTitle>Stop selling this course?</DialogTitle>
            <DialogDescription>
              Nobody can find or buy it anymore. Students who own it keep their
              access. To sell it again, an admin has to approve it again.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeDialog}>
              Back
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={actionMutation.isPending}
              onClick={() =>
                actionMutation.mutate(
                  { type: "unpublish" },
                  { onSettled: closeDialog }
                )
              }
            >
              Stop selling
            </Button>
          </DialogFooter>
        </Dialog>
      )}
    </Card>
  );
}
