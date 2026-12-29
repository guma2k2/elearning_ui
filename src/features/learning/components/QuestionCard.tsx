import { useState } from "react";
import { Trash2 } from "lucide-react";
import { PersonAvatar } from "@/components/PersonAvatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  useCreateAnswerMutation,
  useDeleteAnswerMutation,
  useDeleteQuestionMutation,
} from "@/features/learning/api/learningApi";
import { PostForm } from "@/features/learning/components/PostForm";
import { MAX_QUESTION_TEXT_LENGTH } from "@/features/learning/schemas/learningSchemas";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/store/authStore";
import type { AnswerLecture, QuestionLecture } from "@/types/learning";
import { ROLES } from "@/utils/constants";
import { isSameUser } from "@/utils/user";

interface DeleteButtonProps {
  label: string;
  title: string;
  isPending: boolean;
  onConfirm: (close: () => void) => void;
}

function DeleteButton({
  label,
  title,
  isPending,
  onConfirm,
}: DeleteButtonProps) {
  const { questions: texts } = useMessages();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="-my-2 ml-auto h-9 w-9 shrink-0 text-muted-foreground"
        onClick={() => setIsOpen(true)}
        aria-label={label}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
      {isOpen && (
        <ConfirmDialog
          open
          onOpenChange={setIsOpen}
          title={title}
          description={texts.deleteText}
          confirmLabel={texts.delete}
          destructive
          isPending={isPending}
          onConfirm={() => onConfirm(() => setIsOpen(false))}
        />
      )}
    </>
  );
}

function AnswerItem({ answer }: { answer: AnswerLecture }) {
  const { questions: texts } = useMessages();
  const { formatDate } = useDateFormat();
  const user = useAuthStore((state) => state.user);
  const deleteMutation = useDeleteAnswerMutation();
  const { role, firstName, lastName } = answer.user;
  const canDelete = user?.role === ROLES.ADMIN || isSameUser(user, answer.user);

  return (
    <li className="space-y-2 rounded-lg bg-accent p-4">
      <div className="flex items-start gap-2">
        <p className="flex min-w-0 flex-wrap items-center gap-2 break-words">
          <strong className="font-semibold">
            {firstName} {lastName}
          </strong>
          {role !== ROLES.STUDENT && (
            <Badge variant="secondary">
              {role === ROLES.ADMIN ? texts.admin : texts.instructor}
            </Badge>
          )}
          <span className="tabular-nums">{formatDate(answer.createdAt)}</span>
        </p>
        {canDelete && (
          <DeleteButton
            label={texts.deleteAnswer}
            title={texts.deleteAnswerTitle}
            isPending={deleteMutation.isPending}
            onConfirm={(close) =>
              deleteMutation.mutate(answer, { onSettled: close })
            }
          />
        )}
      </div>
      <p className="whitespace-pre-line break-words">{answer.content}</p>
    </li>
  );
}

export function QuestionCard({ question }: { question: QuestionLecture }) {
  const { questions: texts } = useMessages();
  const { formatDate } = useDateFormat();
  const user = useAuthStore((state) => state.user);
  const answerMutation = useCreateAnswerMutation();
  const deleteMutation = useDeleteQuestionMutation();
  const [isReplying, setIsReplying] = useState(false);
  const { student, answers } = question;
  const name = `${student.firstName} ${student.lastName}`;
  const canDelete = user?.role === ROLES.ADMIN || isSameUser(user, student);

  const closeReply = () => {
    answerMutation.reset();
    setIsReplying(false);
  };

  return (
    <li className="flex gap-4 border-t pt-5 text-sm">
      <PersonAvatar
        name={name}
        photo={student.photo}
        className="h-10 w-10 bg-muted"
      />
      <div className="min-w-0 flex-1 space-y-2 break-words">
        <div className="flex items-start gap-2">
          <p className="min-w-0 tabular-nums text-muted-foreground">
            {name}, {formatDate(question.createdAt)}
          </p>
          {canDelete && (
            <DeleteButton
              label={texts.deleteQuestion}
              title={texts.deleteQuestionTitle}
              isPending={deleteMutation.isPending}
              onConfirm={(close) =>
                deleteMutation.mutate(question.id, { onSettled: close })
              }
            />
          )}
        </div>
        <h3 className="text-base font-semibold">{question.title}</h3>
        {question.description && (
          <p className="whitespace-pre-line">{question.description}</p>
        )}

        {answers.length === 0 ? (
          <p className="text-muted-foreground">{texts.noAnswers}</p>
        ) : (
          <ul className="space-y-2 pt-2">
            {answers.map((answer) => (
              <AnswerItem
                key={`${answer.user.role}-${answer.id}`}
                answer={answer}
              />
            ))}
          </ul>
        )}

        {user &&
          (isReplying ? (
            <PostForm
              label={texts.yourAnswer}
              submitLabel={texts.reply}
              maxLength={MAX_QUESTION_TEXT_LENGTH}
              isPending={answerMutation.isPending}
              error={answerMutation.error}
              onSubmit={(content) =>
                answerMutation.mutate(
                  { role: user.role, questionLectureId: question.id, content },
                  { onSuccess: closeReply }
                )
              }
              onCancel={closeReply}
            />
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="-ml-3"
              onClick={() => setIsReplying(true)}
            >
              {texts.reply}
            </Button>
          ))}
      </div>
    </li>
  );
}
