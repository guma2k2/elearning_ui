import Link from "next/link";
import { Ban, Eye, MessageSquare, Pencil, Send, Trash2 } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/DropdownMenu";
import type { CourseAction } from "@/hooks/useStaffCourseMutations";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminCourse } from "@/types/course";
import {
  adminCourseEditRoute,
  adminCourseQuestionsRoute,
  courseLearningRoute,
} from "@/utils/constants";
import { getCourseStage } from "@/utils/courseStatus";

interface CourseMenuProps {
  course: AdminCourse;
  onAction: (action: CourseAction) => void;
}

export function CourseMenu({ course, onAction }: CourseMenuProps) {
  const { teach } = useMessages();
  const stage = getCourseStage(course);

  return (
    <>
      <DropdownMenuItem asChild>
        <Link href={adminCourseEditRoute(course.id)}>
          <Pencil className="h-4 w-4" />
          {stage === "inReview" ? teach.open : teach.edit}
        </Link>
      </DropdownMenuItem>
      <DropdownMenuItem asChild>
        <Link href={adminCourseQuestionsRoute(course.id)}>
          <MessageSquare className="h-4 w-4" />
          {teach.questions}
        </Link>
      </DropdownMenuItem>
      <DropdownMenuItem asChild>
        <Link
          href={courseLearningRoute(course.slug)}
          target="_blank"
          prefetch={false}
        >
          <Eye className="h-4 w-4" />
          {teach.preview}
        </Link>
      </DropdownMenuItem>
      {stage === "inReview" && (
        <DropdownMenuItem onClick={() => onAction("cancel")}>
          <Ban className="h-4 w-4" />
          {teach.actions.cancel.confirm}
        </DropdownMenuItem>
      )}
      {stage === "onSale" && (
        <DropdownMenuItem destructive onClick={() => onAction("stopSelling")}>
          <Ban className="h-4 w-4" />
          {teach.actions.stopSelling.confirm}
        </DropdownMenuItem>
      )}
      {(stage === "draft" || stage === "needsChanges") && (
        <>
          <DropdownMenuItem onClick={() => onAction("submit")}>
            <Send className="h-4 w-4" />
            {teach.submitForReview}
          </DropdownMenuItem>
          <DropdownMenuItem destructive onClick={() => onAction("delete")}>
            <Trash2 className="h-4 w-4" />
            {teach.delete}
          </DropdownMenuItem>
        </>
      )}
    </>
  );
}
