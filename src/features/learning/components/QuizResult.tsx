import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { QuizSolution } from "@/features/learning/components/QuizSolution";
import type {
  LearnQuestion,
  LearnQuiz,
  QuizAttemptResult,
} from "@/types/learning";

interface QuizResultProps {
  quiz: LearnQuiz;
  result: QuizAttemptResult;
  getChosenIds: (question: LearnQuestion) => number[];
  onRetry: () => void;
}

export function QuizResult({
  quiz,
  result,
  getChosenIds,
  onRetry,
}: QuizResultProps) {
  return (
    <Card className="mx-auto w-full max-w-3xl">
      <CardContent className="space-y-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
          <div className="space-y-1" role="status">
            <h2 className="text-xl font-bold">{quiz.title}</h2>
            <p className="font-medium">
              {result.passed ? "Passed" : "Not passed"} with {result.score}%
            </p>
            <p className="text-sm text-muted-foreground">
              {result.correctCount} of {result.questionCount} questions right.
              You need 80% to pass.
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            <RotateCcw className="h-3.5 w-3.5" />
            Try again
          </Button>
        </div>

        <ol className="space-y-6">
          {quiz.questions.map((question) => {
            const questionResult = result.questions.find(
              ({ questionId }) => questionId === question.id
            );
            return (
              <li key={question.id} className="space-y-3">
                <div className="flex items-start gap-2">
                  {questionResult &&
                    (questionResult.correct ? (
                      <CheckCircle2
                        className="mt-1 h-4 w-4 shrink-0 text-emerald-600"
                        aria-label="Right"
                      />
                    ) : (
                      <XCircle
                        className="mt-1 h-4 w-4 shrink-0 text-destructive"
                        aria-label="Wrong"
                      />
                    ))}
                  <p className="font-medium">
                    {question.title}
                    {!questionResult && (
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        Not graded
                      </span>
                    )}
                  </p>
                </div>
                <QuizSolution
                  answers={question.answers.map(({ id, answerText }) => ({
                    id,
                    text: answerText,
                    ...questionResult?.answers?.find(
                      (answer) => answer.id === id
                    ),
                  }))}
                  chosenIds={getChosenIds(question)}
                />
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}
