import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye } from "lucide-react";
import { GuardedLink } from "@/components/layout/GuardedLink";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/Field";
import { ReadyList } from "@/features/teach/components/editor/ReadyList";
import { ReviewButtons } from "@/features/teach/components/editor/ReviewButtons";
import { StageNotes } from "@/features/teach/components/editor/StageNotes";
import { StatusButtons } from "@/features/teach/components/editor/StatusButtons";
import { getReadiness } from "@/features/teach/courseReadiness";
import { STAGE_BADGES, getCourseStage } from "@/features/teach/courseStatus";
import type { EditorPart } from "@/features/teach/editorParts";
import { HIDDEN_BY_OPEN_ITEM } from "@/features/teach/openItem";
import { useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/store/authStore";
import { useUnsavedStore } from "@/store/unsavedStore";
import type { AdminCourse } from "@/types/course";
import { cn } from "@/utils/cn";
import {
  ADMIN_ROUTES,
  COURSE_STATUS,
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

interface EditorHeadProps {
  course: AdminCourse;
  onOpenPart: (part: EditorPart) => void;
}

export function EditorHead({ course, onOpenPart }: EditorHeadProps) {
  const { editor, teach } = useMessages();
  const user = useAuthStore((state) => state.user);
  const isUnsaved = useUnsavedStore(
    ({ names }) => Object.keys(names).length > 0
  );
  const [refusal, setRefusal] = useState<"unsaved" | "missing" | null>(null);

  const isAdmin = user?.role === ROLES.ADMIN;
  const isOwner = user?.id === course.user?.id;
  const isDraft = course.status === COURSE_STATUS.UNPUBLISHED;
  const isInReview = course.status === COURSE_STATUS.UNDER_REVIEW;
  const needsCheck =
    isAdmin &&
    course.status === COURSE_STATUS.PUBLISHED &&
    wasEditedAfterReview(course);
  const isMissing = getReadiness(course).some(({ isReady }) => !isReady);
  const stage = getCourseStage(course);

  const checkBeforeSubmit = () => {
    const reason = isUnsaved ? "unsaved" : isMissing ? "missing" : null;
    setRefusal(reason);
    return reason === null;
  };

  return (
    <div className="flex flex-col gap-3">
      <GuardedLink
        href={ADMIN_ROUTES.COURSES}
        className="inline-flex min-h-7 items-center gap-1.5 self-start rounded-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {teach.courses}
      </GuardedLink>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h1 className="min-w-0 break-words text-2xl font-bold tracking-tight">
            {course.title}
          </h1>
          <Badge variant={STAGE_BADGES[stage]} className="whitespace-nowrap">
            {teach.stages[stage]}
          </Badge>
        </div>
        <div className={cn("flex flex-wrap gap-2", HIDDEN_BY_OPEN_ITEM)}>
          <Button variant="outline" asChild>
            {/* In a new tab, so that coming back does not load a newer version to approve. */}
            <Link
              href={courseLearningRoute(course.slug)}
              target="_blank"
              prefetch={false}
            >
              <Eye className="h-4 w-4" aria-hidden />
              {teach.preview}
            </Link>
          </Button>
          <StatusButtons
            course={course}
            isOwner={isOwner}
            checkBeforeSubmit={checkBeforeSubmit}
          />
          {isAdmin && !isDraft && (
            <ReviewButtons
              course={course}
              canApprove={isInReview || needsCheck}
            />
          )}
        </div>
      </div>

      <StageNotes course={course} isOwner={isOwner} needsCheck={needsCheck} />
      {isDraft && <ReadyList course={course} onOpenPart={onOpenPart} />}
      {isDraft && refusal === "unsaved" && isUnsaved && (
        <FieldError className="text-sm">{editor.saveFirst}</FieldError>
      )}
      {isDraft && refusal === "missing" && isMissing && (
        <FieldError className="text-sm">{editor.notReady}</FieldError>
      )}
    </div>
  );
}
