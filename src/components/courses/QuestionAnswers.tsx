import type { ReactNode } from "react";
import { Circle, CircleCheck } from "lucide-react";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Question } from "@/types/course";
import { sortAnswers } from "@/utils/sortAnswers";

interface QuestionAnswersProps {
  question: Question;
  /** From 1. */
  place: number;
  /** Next to the question. */
  actions?: ReactNode;
}

/** A quiz question with all answers, the right ones and the explanations. */
export function QuestionAnswers({
  question,
  place,
  actions,
}: QuestionAnswersProps) {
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
        {actions}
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
