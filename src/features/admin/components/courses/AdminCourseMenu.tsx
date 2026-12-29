import Link from "next/link";
import { Ban, Eye, MessageSquare, Pencil, Send, Trash2 } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/DropdownMenu";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminCourse } from "@/types/course";
import {
  adminCourseCheckRoute,
  adminCourseEditRoute,
  adminCourseQuestionsRoute,
} from "@/utils/constants";
import { getCourseStage, wasEditedAfterReview } from "@/utils/courseStatus";

export type AdminCourseAction = "submit" | "delete" | "takeOffSale";

interface AdminCourseMenuProps {
  course: AdminCourse;
  onAction: (action: AdminCourseAction) => void;
}

export function AdminCourseMenu({ course, onAction }: AdminCourseMenuProps) {
  const { admin, teach } = useMessages();
  const stage = getCourseStage(course);
  const isOnSale = stage === "onSale";
  const isInReview = stage === "inReview";

  const getOpenLabel = () => {
    if (isInReview) return admin.courses.review;
    return isOnSale && wasEditedAfterReview(course)
      ? admin.courses.checkChanges
      : teach.open;
  };

  return (
    <>
      <DropdownMenuItem asChild>
        <Link href={adminCourseCheckRoute(course.id)}>
          <Eye className="h-4 w-4" />
          {getOpenLabel()}
        </Link>
      </DropdownMenuItem>
      {!isInReview && (
        <DropdownMenuItem asChild>
          <Link href={adminCourseEditRoute(course.id)}>
            <Pencil className="h-4 w-4" />
            {teach.edit}
          </Link>
        </DropdownMenuItem>
      )}
      <DropdownMenuItem asChild>
        <Link href={adminCourseQuestionsRoute(course.id)}>
          <MessageSquare className="h-4 w-4" />
          {teach.questions}
        </Link>
      </DropdownMenuItem>
      {isOnSale && (
        <DropdownMenuItem destructive onClick={() => onAction("takeOffSale")}>
          <Ban className="h-4 w-4" />
          {admin.courses.takeOffSale.confirm}
        </DropdownMenuItem>
      )}
      {!isOnSale && !isInReview && (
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
