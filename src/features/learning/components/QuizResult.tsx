import { RotateCcw } from "lucide-react";
import { QuizQuestion } from "@/components/QuizQuestion";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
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
                <QuizQuestion
                  id={question.id}
                  title={question.title}
                  type={question.type}
                  answers={question.answers.map(({ id, answerText }) => ({
                    id,
                    text: answerText,
                    ...questionResult?.answers?.find(
                      (answer) => answer.id === id
                    ),
                  }))}
                  selectedIds={getChosenIds(question)}
                  result={
                    questionResult &&
                    (questionResult.correct ? "correct" : "incorrect")
                  }
                  disabled
                />
                {!questionResult && (
                  <p className="text-sm text-muted-foreground">Not graded</p>
                )}
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}
