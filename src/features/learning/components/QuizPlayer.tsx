"use client";

import { useState } from "react";
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import type { QuizItem } from "@/types/course";
import { cn } from "@/utils/cn";

interface QuizPlayerProps {
  quiz: QuizItem;
  onComplete: () => void;
  isSaving: boolean;
}

export function QuizPlayer({ quiz, onComplete, isSaving }: QuizPlayerProps) {
  const questions = quiz.questions ?? [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswerId, setSelectedAnswerId] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (questions.length === 0) {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
          <HelpCircle className="h-10 w-10 text-muted-foreground" />
          <h2 className="text-xl font-semibold">{quiz.title}</h2>
          <p className="text-sm text-muted-foreground">
            {quiz.description || "This quiz has no questions yet."}
          </p>
          <Button onClick={onComplete} disabled={isSaving || quiz.finished}>
            {quiz.finished ? "Completed" : "Mark quiz complete"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const question = questions[currentIndex];
  const selectedAnswer = question.answers.find(
    (answer) => answer.id === selectedAnswerId
  );
  const isLastQuestion = currentIndex === questions.length - 1;

  const handleNext = () => {
    setSelectedAnswerId(null);
    setSubmitted(false);
    setCurrentIndex((prev) => prev + 1);
  };

  const handleRetry = () => {
    setSelectedAnswerId(null);
    setSubmitted(false);
    setCurrentIndex(0);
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
          <Button type="button" variant="ghost" size="sm" onClick={handleRetry}>
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </Button>
        </div>

        <p className="text-base font-medium">{question.title}</p>

        <div className="space-y-2.5">
          {question.answers.map((answer, idx) => {
            const answerId = answer.id ?? idx;
            const isSelected = selectedAnswerId === answerId;
            const showCorrect = submitted && answer.correct;
            const showWrong = submitted && isSelected && !answer.correct;

            return (
              <button
                key={answerId}
                type="button"
                disabled={submitted}
                onClick={() => setSelectedAnswerId(answerId)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors",
                  isSelected && !submitted && "border-primary bg-accent",
                  showCorrect &&
                    "border-emerald-500 bg-emerald-50 text-emerald-900",
                  showWrong &&
                    "border-destructive bg-destructive/10 text-destructive",
                  !isSelected && !submitted && "hover:bg-muted/50"
                )}
              >
                <span>{answer.answerText}</span>
                {showCorrect && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                )}
                {showWrong && (
                  <XCircle className="h-4 w-4 shrink-0 text-destructive" />
                )}
              </button>
            );
          })}
        </div>

        {submitted && selectedAnswer?.reason && (
          <div className="rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
            <strong className="text-foreground">Explanation:</strong>{" "}
            {selectedAnswer.reason}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2 pt-2">
          {!submitted ? (
            <Button
              type="button"
              onClick={() => setSubmitted(true)}
              disabled={selectedAnswerId === null}
            >
              Check answer
            </Button>
          ) : isLastQuestion ? (
            <Button
              type="button"
              onClick={onComplete}
              disabled={isSaving || quiz.finished}
            >
              {quiz.finished ? "Quiz completed" : "Finish quiz"}
            </Button>
          ) : (
            <Button type="button" onClick={handleNext}>
              Next question
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
