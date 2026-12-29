import { useState } from "react";
import { QuizQuestion } from "@/components/QuizQuestion";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import type { LearnQuiz } from "@/types/learning";

/** What the course owner and admins see: the solution, and nothing to submit. */
export function QuizPreview({ quiz }: { quiz: LearnQuiz }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const question = quiz.questions.at(questionIndex);

  return (
    <Card className="mx-auto w-full max-w-3xl">
      <CardContent className="space-y-6 p-6 sm:p-8">
        <div className="border-b pb-4">
          <p className="text-xs font-medium text-primary">
            Quiz preview
            {question && (
              <>
                {" "}
                &bull; Question {questionIndex + 1} of {quiz.questions.length}
              </>
            )}
          </p>
          <h2 className="mt-1 text-xl font-bold">{quiz.title}</h2>
        </div>

        {quiz.description && (
          <p className="whitespace-pre-line text-sm text-muted-foreground">
            {quiz.description}
          </p>
        )}

        {question ? (
          <>
            <QuizQuestion
              id={question.id}
              title={question.title}
              type={question.type}
              answers={question.answers.map(({ answerText, ...answer }) => ({
                ...answer,
                text: answerText,
              }))}
              selectedIds={[]}
              disabled
              showSolution
            />
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={questionIndex === 0}
                onClick={() => setQuestionIndex(questionIndex - 1)}
              >
                Previous
              </Button>
              <Button
                type="button"
                disabled={questionIndex === quiz.questions.length - 1}
                onClick={() => setQuestionIndex(questionIndex + 1)}
              >
                Next question
              </Button>
            </div>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            This quiz has no questions yet.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
