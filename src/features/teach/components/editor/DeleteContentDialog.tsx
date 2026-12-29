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
];

export interface DeletedContent {
  type: ContentType;
  id: number;
  title: string;
}

interface DeleteContentDialogProps {
  courseId: number;
  content: DeletedContent;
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
  const { type, title } = content;

  return (
    <ConfirmDialog
      open
      onOpenChange={onClose}
      title={editor.deleteTitle(title)}
      description={editor.deleteText[type]}
      confirmLabel={editor.delete}
      destructive
      isPending={isPending}
      onConfirm={() =>
        mutate(content, {
          onSuccess: () => {
            toast.success(editor.deleted(title));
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
