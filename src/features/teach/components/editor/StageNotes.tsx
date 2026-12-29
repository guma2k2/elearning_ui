import { Alert } from "@/components/ui/Alert";
import { getCourseStage } from "@/features/teach/courseStatus";
import { useMessages } from "@/i18n/LanguageProvider";
import type { AdminCourse } from "@/types/course";

interface StageNotesProps {
  course: AdminCourse;
  isOwner: boolean;
  /** Only admins hear that a course on sale has to be checked again. */
  needsCheck: boolean;
}

export function StageNotes({ course, isOwner, needsCheck }: StageNotesProps) {
  const { editor } = useMessages();

  switch (getCourseStage(course)) {
    case "draft":
      return null;
    case "needsChanges":
      return (
        <Alert variant="destructive" title={editor.refusedTitle}>
          <p className="whitespace-pre-line break-words">{course.reason}</p>
          <p>{editor.refusedText}</p>
        </Alert>
      );
    case "inReview":
      return (
        <Alert title={editor.inReviewTitle}>
          {isOwner ? editor.inReviewOwnerText : editor.inReviewText}
        </Alert>
      );
    case "onSale":
      return (
        <>
          <p className="text-muted-foreground">{editor.onSaleText}</p>
          {needsCheck && <Alert variant="warning" title={editor.editedTitle} />}
        </>
      );
  }
}
