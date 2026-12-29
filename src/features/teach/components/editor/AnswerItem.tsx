import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useDeleteAnswerMutation } from "@/features/teach/api/questionsApi";
import { AnswerForm } from "@/features/teach/components/editor/AnswerForm";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/store/authStore";
import { getApiErrorMessage } from "@/types/api";
import type { AnswerLecture } from "@/types/learning";
import { cn } from "@/utils/cn";
import { ROLES } from "@/utils/constants";
import { isSameUser } from "@/utils/user";

interface AnswerItemProps {
  courseId: number;
  questionId: number;
  answer: AnswerLecture;
}

export function AnswerItem({ courseId, questionId, answer }: AnswerItemProps) {
  const { apiErrors, editor, questions } = useMessages();
  const { formatDate } = useDateFormat();
  const user = useAuthStore((state) => state.user);
  const deleteMutation = useDeleteAnswerMutation(courseId);
  const [open, setOpen] = useState<"edit" | "delete" | null>(null);
  const close = () => setOpen(null);

  const { role, firstName, lastName } = answer.user;
  const isOwn = isSameUser(user, answer.user);

  return (
    <li
      className={cn(
        "space-y-1 rounded-lg px-4 py-3",
        isOwn ? "bg-accent" : "bg-muted"
      )}
    >
      <div className="flex min-h-9 items-center justify-between gap-3">
        <p className="flex min-w-0 flex-wrap items-center gap-2">
          <strong className="break-words font-semibold">
            {firstName} {lastName}
          </strong>
          {role !== ROLES.STUDENT && (
            <Badge variant="secondary">
              {role === ROLES.ADMIN ? questions.admin : questions.instructor}
            </Badge>
          )}
          <span className="tabular-nums text-muted-foreground">
            {formatDate(answer.createdAt)}
          </span>
        </p>
        {open !== "edit" && (
          <div className="flex shrink-0">
            {isOwn && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                aria-label={editor.editAnswer}
                onClick={() => setOpen("edit")}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
            {(isOwn || user?.role === ROLES.ADMIN) && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                aria-label={questions.deleteAnswer}
                onClick={() => setOpen("delete")}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </div>
      {open === "edit" ? (
        <AnswerForm
          courseId={courseId}
          questionId={questionId}
          answer={answer}
          onClose={close}
        />
      ) : (
        <p className="whitespace-pre-line break-words">{answer.content}</p>
      )}
      {open === "delete" && (
        <ConfirmDialog
          open
          onOpenChange={close}
          title={questions.deleteAnswerTitle}
          description={questions.deleteText}
          confirmLabel={questions.deleteAnswer}
          destructive
          isPending={deleteMutation.isPending}
          onConfirm={() =>
            deleteMutation.mutate(answer, {
              onSuccess: () => toast.success(questions.answerDeleted),
              onError: (error) =>
                toast.error(
                  getApiErrorMessage(error, questions.deleteFailed, apiErrors)
                ),
              onSettled: close,
            })
          }
        />
      )}
    </li>
  );
}
