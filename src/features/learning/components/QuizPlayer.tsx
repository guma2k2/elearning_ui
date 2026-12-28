import { useRef, useState } from "react";
import { HelpCircle, Loader2, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import {
  isQuizChangedError,
  useSubmitQuizMutation,
} from "@/features/learning/api/learningApi";
import { QuizResult } from "@/features/learning/components/QuizResult";
import type { LearnQuestion, LearnQuiz } from "@/types/learning";
import { cn } from "@/utils/cn";

interface QuizPlayerProps {
  slug: string;
  quiz: LearnQuiz;
}

export function QuizPlayer({ slug, quiz }: QuizPlayerProps) {
  const { questions } = quiz;
  const submitMutation = useSubmitQuizMutation(slug, quiz.id);
  // Two fast clicks arrive before the button is disabled.
  const isSubmittingRef = useRef(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [chosenIds, setChosenIds] = useState<Record<number, number[]>>({});

  // The quiz can be loaded again with fewer answers or questions.
  const getChosenIds = ({ id, answers }: LearnQuestion) =>
    (chosenIds[id] ?? []).filter((answerId) =>
      answers.some((answer) => answer.id === answerId)
    );

  const handleRestart = () => {
    submitMutation.reset();
    setQuestionIndex(0);
    setChosenIds({});
  };

  if (submitMutation.data) {
    return (
      <QuizResult
        quiz={quiz}
        result={submitMutation.data}
        getChosenIds={getChosenIds}
        onRetry={handleRestart}
      />
    );
  }

  if (questions.length === 0) {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
          <HelpCircle className="h-10 w-10 text-muted-foreground" />
          <h2 className="text-xl font-semibold">{quiz.title}</h2>
          <p className="text-sm text-muted-foreground">
            This quiz has no questions yet.
          </p>
        </CardContent>
      </Card>
    );
  }

  const currentIndex = Math.min(questionIndex, questions.length - 1);
  const question = questions[currentIndex];
  const currentIds = getChosenIds(question);
  const isMultiple = question.type === "MULTIPLE_CHOICE";
  const isLastQuestion = currentIndex === questions.length - 1;
  const isComplete = questions.every((item) => getChosenIds(item).length > 0);

  const handleChoose = (answerId: number) => {
    const others = currentIds.filter((id) => id !== answerId);
    const next = !isMultiple
      ? [answerId]
      : others.length < currentIds.length
        ? others
        : [...others, answerId];
    setChosenIds((prev) => ({ ...prev, [question.id]: next }));
  };

  const handleSubmit = () => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    submitMutation.mutate(
      {
        answers: questions.map((item) => ({
          questionId: item.id,
          answerIds: getChosenIds(item),
        })),
      },
      {
        onError: (error) => {
          if (isQuizChangedError(error)) {
            setQuestionIndex(0);
          }
        },
        onSettled: () => {
          isSubmittingRef.current = false;
        },
      }
    );
  };

  return (
    <Card className="mx-auto w-full max-w-3xl">
      <CardContent className="space-y-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-primary">
              Quiz &bull; Question {currentIndex + 1} of {questions.length}
            </p>
            <h2 className="mt-1 text-xl font-bold">{quiz.title}</h2>
          </div>
          <div className="flex items-center gap-2">
            {typeof quiz.bestScore === "number" && (
              <Badge variant="secondary">Best score {quiz.bestScore}%</Badge>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRestart}
              disabled={submitMutation.isPending}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restart
            </Button>
          </div>
        </div>

        {quiz.description && (
          <p className="whitespace-pre-line text-sm text-muted-foreground">
            {quiz.description}
          </p>
        )}

        <fieldset
          key={question.id}
          className="space-y-2.5"
          disabled={submitMutation.isPending}
        >
          <legend className="mb-3 text-base font-medium">
            {question.title}
            {isMultiple && (
              <span className="block text-sm font-normal text-muted-foreground">
                Choose all correct answers.
              </span>
            )}
          </legend>
          {question.answers.map((answer) => {
            const isChosen = currentIds.includes(answer.id);
            return (
              <label
                key={answer.id}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors",
                  isChosen ? "border-primary bg-accent" : "hover:bg-muted/50"
                )}
              >
                <input
                  type={isMultiple ? "checkbox" : "radio"}
                  name={`question-${question.id}`}
                  checked={isChosen}
                  onChange={() => handleChoose(answer.id)}
                  className="h-4 w-4 shrink-0 accent-primary"
                />
                {answer.answerText}
              </label>
            );
          })}
        </fieldset>

        <div className="flex flex-wrap justify-end gap-2 pt-2">
          {currentIndex > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setQuestionIndex(currentIndex - 1)}
              disabled={submitMutation.isPending}
            >
              Previous
            </Button>
          )}
          {isLastQuestion ? (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={!isComplete || submitMutation.isPending}
            >
              {submitMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Submit quiz
            </Button>
          ) : (
            <Button
              type="button"
              onClick={() => setQuestionIndex(currentIndex + 1)}
              disabled={currentIds.length === 0}
            >
              Next question
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
