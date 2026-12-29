import { Circle, CircleCheck, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { sortAnswers } from "@/features/teach/sortAnswers";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Question } from "@/types/course";

interface QuestionItemProps {
  question: Question;
  /** From 1. */
  place: number;
  isLocked: boolean;
  isBusy: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function QuestionItem({
  question,
  place,
  isLocked,
  isBusy,
  onEdit,
  onDelete,
}: QuestionItemProps) {
  const { editor } = useMessages();

  return (
    <>
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <h4 className="whitespace-pre-line break-words font-semibold">
            {place}. {question.title}
          </h4>
          <p className="text-xs text-muted-foreground">
            {question.type === "SINGLE_CHOICE"
              ? editor.oneAnswer
              : editor.severalAnswers}
          </p>
        </div>
        {!isLocked && (
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={editor.editQuestion(place)}
              disabled={isBusy}
              onClick={onEdit}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={editor.deleteQuestion(place)}
              disabled={isBusy}
              onClick={onDelete}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
      <ul className="space-y-2 pt-3">
        {sortAnswers(question.answers).map((answer) => (
          <li key={answer.id} className="flex items-start gap-2.5">
            {answer.correct ? (
              <CircleCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-success"
                aria-hidden
              />
            ) : (
              <Circle
                className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                aria-hidden
              />
            )}
            <div className="min-w-0 whitespace-pre-line break-words">
              {answer.correct && (
                <span className="sr-only">{editor.rightAnswer} </span>
              )}
              {answer.answerText}
              {answer.reason && (
                <p className="text-xs text-muted-foreground">{answer.reason}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
