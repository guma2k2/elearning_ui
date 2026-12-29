import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MessageSquare, Trash2 } from "lucide-react";
import { FormTextarea } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FieldGroup } from "@/components/ui/Field";
import {
  useCreateAnswerMutation,
  useDeleteAnswerMutation,
} from "@/features/learning/api/learningApi";
import {
  answerLectureSchema,
  type AnswerLectureFormValues,
} from "@/features/learning/schemas/learningSchemas";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useAuthStore } from "@/store/authStore";
import type { AnswerLecture, QuestionLecture } from "@/types/learning";
import { ROLES } from "@/utils/constants";
import { isSameUser } from "@/utils/user";

interface ReplyFormProps {
  questionId: number;
  role: string;
}

function ReplyForm({ questionId, role }: ReplyFormProps) {
  const createAnswerMutation = useCreateAnswerMutation();
  const { control, handleSubmit, reset } = useForm<AnswerLectureFormValues>({
    resolver: zodResolver(answerLectureSchema),
    defaultValues: { content: "" },
  });

  const onSubmit = (values: AnswerLectureFormValues) => {
    createAnswerMutation.mutate(
      { role, questionLectureId: questionId, content: values.content },
      { onSuccess: () => reset({ content: "" }) }
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup className="gap-2">
        <FormTextarea
          control={control}
          name="content"
          rows={2}
          placeholder="Write a reply..."
          aria-label="Reply content"
        />
        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            disabled={createAnswerMutation.isPending}
          >
            {createAnswerMutation.isPending && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            )}
            Reply
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}

interface QuestionCardProps {
  question: QuestionLecture;
  isExpanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
}

export function QuestionCard({
  question,
  isExpanded,
  onToggle,
  onDelete,
}: QuestionCardProps) {
  const user = useAuthStore((state) => state.user);
  const { formatDate } = useDateFormat();
  const isAdmin = user?.role === ROLES.ADMIN;
  const deleteAnswerMutation = useDeleteAnswerMutation();
  const [answerToDelete, setAnswerToDelete] = useState<AnswerLecture | null>(
    null
  );
  const canDeleteQuestion = isAdmin || isSameUser(user, question.student);

  return (
    <div className="space-y-3 rounded-lg border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h4 className="font-semibold">{question.title}</h4>
          <p className="text-xs text-muted-foreground">
            {question.student.firstName} {question.student.lastName}{" "}
            &bull; {formatDate(question.createdAt)}
          </p>
        </div>
        {canDeleteQuestion && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={onDelete}
            aria-label="Delete question"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {question.description && (
        <p className="whitespace-pre-line text-sm text-muted-foreground">
          {question.description}
        </p>
      )}

      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-8 px-2 text-xs"
        onClick={onToggle}
        aria-expanded={isExpanded}
      >
        <MessageSquare className="h-3.5 w-3.5" />
        {question.answers.length} repl
        {question.answers.length === 1 ? "y" : "ies"}
      </Button>

      {isExpanded && (
        <div className="space-y-3 border-t pt-3">
          {question.answers.map((answer) => (
            <div
              key={`${answer.user.role}-${answer.id}`}
              className="flex items-start justify-between gap-3 rounded-md bg-muted/40 p-3 text-sm"
            >
              <div className="space-y-1">
                <p className="text-xs font-medium">
                  {answer.user.firstName} {answer.user.lastName}{" "}
                  <span className="font-normal text-muted-foreground">
                    &bull; {formatDate(answer.createdAt)}
                  </span>
                </p>
                <p className="whitespace-pre-line">{answer.content}</p>
              </div>
              {(isAdmin || isSameUser(user, answer.user)) && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive hover:text-destructive"
                  onClick={() => setAnswerToDelete(answer)}
                  aria-label="Delete reply"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              )}
            </div>
          ))}

          {user && (
            <ReplyForm questionId={question.id} role={user.role} />
          )}
        </div>
      )}

      {answerToDelete && (
        <ConfirmDialog
          open
          onOpenChange={() => setAnswerToDelete(null)}
          title="Delete this reply?"
          description="The reply will be deleted."
          confirmLabel="Delete reply"
          destructive
          isPending={deleteAnswerMutation.isPending}
          onConfirm={() =>
            deleteAnswerMutation.mutate(answerToDelete, {
              onSuccess: () => setAnswerToDelete(null),
            })
          }
        />
      )}
    </div>
  );
}
