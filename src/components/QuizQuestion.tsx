import { CircleCheck, CircleX } from "lucide-react";
import { useMessages } from "@/i18n/LanguageProvider";
import type { QuestionType } from "@/types/course";
import { cn } from "@/utils/cn";

export interface QuizAnswerOption {
  id: number;
  text: string;
  /** Left out until the student has passed the quiz. */
  correct?: boolean;
  reason?: string | null;
}

export interface QuizQuestionProps {
  id: number;
  title: string;
  type: QuestionType;
  answers: ReadonlyArray<QuizAnswerOption>;
  selectedIds: readonly number[];
  /** Left out when the answers are locked. */
  onChange?: (selectedIds: number[]) => void;
  /** The server's grade. It locks the answers and shows the solution. */
  result?: "correct" | "incorrect";
  /** Locks the answers without a grade. */
  disabled?: boolean;
  /** Marks the right answers without a grade, for the preview. */
  showSolution?: boolean;
}

export function QuizQuestion({
  id,
  title,
  type,
  answers,
  selectedIds,
  onChange,
  result,
  disabled = false,
  showSolution = false,
}: QuizQuestionProps) {
  const { quiz: texts } = useMessages();
  const isMultiple = type === "MULTIPLE_CHOICE";
  const isGraded = result !== undefined;
  const isLocked = disabled || isGraded;
  const hasSolution = showSolution || isGraded;

  const toggle = (answerId: number) => {
    if (!isMultiple) {
      onChange?.([answerId]);
    } else if (selectedIds.includes(answerId)) {
      onChange?.(selectedIds.filter((selected) => selected !== answerId));
    } else {
      onChange?.([...selectedIds, answerId]);
    }
  };

  return (
    <fieldset disabled={isLocked} className="space-y-3">
      <legend className="whitespace-pre-line break-words text-base font-medium">{title}</legend>
      <p className="text-sm text-muted-foreground">
        {isMultiple ? texts.chooseAll : texts.chooseOne}
      </p>

      {answers.map((answer) => {
        const isSelected = selectedIds.includes(answer.id);
        const isRight = hasSolution && answer.correct === true;
        const isWrong = hasSolution && isSelected && answer.correct === false;

        return (
          <label
            key={answer.id}
            className={cn(
              "flex items-start gap-3 rounded-lg border border-input px-4 py-3 text-sm transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2",
              !isLocked && "cursor-pointer hover:bg-accent",
              isSelected && "border-primary bg-accent",
              isRight &&
                "border-success bg-success-subtle text-success-subtle-foreground",
              isWrong &&
                "border-destructive bg-destructive-subtle text-destructive-subtle-foreground"
            )}
          >
            <input
              type={isMultiple ? "checkbox" : "radio"}
              name={`question-${id}`}
              checked={isSelected}
              onChange={() => toggle(answer.id)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-primary focus-visible:outline-none"
            />
            <span className="min-w-0 flex-1 whitespace-pre-line break-words">
              {answer.text}
              {hasSolution && answer.reason && (
                <span className="mt-1 block text-xs">{answer.reason}</span>
              )}
            </span>
            {isRight && (
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium">
                <CircleCheck className="h-4 w-4 text-success" aria-hidden />
                {texts.correctAnswer}
              </span>
            )}
            {isWrong && (
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium">
                <CircleX className="h-4 w-4 text-destructive" aria-hidden />
                {texts.notCorrect}
              </span>
            )}
          </label>
        );
      })}

      {isGraded && (
        <p
          className={cn(
            "inline-flex items-center gap-1.5 text-sm font-medium",
            result === "correct"
              ? "text-success-subtle-foreground"
              : "text-destructive-subtle-foreground"
          )}
        >
          {result === "correct" ? (
            <CircleCheck className="h-4 w-4 text-success" aria-hidden />
          ) : (
            <CircleX className="h-4 w-4 text-destructive" aria-hidden />
          )}
          {result === "correct" ? texts.gotRight : texts.gotWrong}
        </p>
      )}
    </fieldset>
  );
}
