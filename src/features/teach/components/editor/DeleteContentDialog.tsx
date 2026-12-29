import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  useDeleteContentMutation,
  type ContentType,
} from "@/features/teach/api/curriculumApi";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";

const GONE_CODES: readonly (string | undefined)[] = [
  API_ERROR_CODES.SECTION_NOT_FOUND,
  API_ERROR_CODES.LECTURE_NOT_FOUND,
  API_ERROR_CODES.QUIZ_NOT_FOUND,
  API_ERROR_CODES.QUESTION_NOT_FOUND,
];

export interface DeletedContent {
  type: Exclude<ContentType, "question">;
  id: number;
  title: string;
}

export interface DeletedQuestion {
  type: "question";
  id: number;
  /** From 1. */
  place: number;
}

interface DeleteContentDialogProps {
  courseId: number;
  content: DeletedContent | DeletedQuestion;
  /** Also called when someone else deleted it first. */
  onDeleted: () => void;
  onClose: () => void;
}

export function DeleteContentDialog({
  courseId,
  content,
  onDeleted,
  onClose,
}: DeleteContentDialogProps) {
  const { apiErrors, editor } = useMessages();
  const { mutate, isPending } = useDeleteContentMutation(courseId);
  const texts =
    content.type === "question"
      ? {
          title: editor.deleteQuestionTitle(content.place),
          deleted: editor.questionDeleted,
        }
      : {
          title: editor.deleteTitle(content.title),
          deleted: editor.deleted(content.title),
        };

  return (
    <ConfirmDialog
      open
      onOpenChange={onClose}
      title={texts.title}
      description={editor.deleteText[content.type]}
      confirmLabel={editor.delete}
      destructive
      isPending={isPending}
      onConfirm={() =>
        mutate(content, {
          onSuccess: () => {
            toast.success(texts.deleted);
            onDeleted();
          },
          onError: (error) => {
            toast.error(
              getApiErrorMessage(error, editor.deleteFailed, {
                ...apiErrors,
                course_not_ready: editor.lastVideo,
              })
            );
            if (GONE_CODES.includes(getApiErrorCode(error))) onDeleted();
          },
          onSettled: onClose,
        })
      }
    />
  );
}
