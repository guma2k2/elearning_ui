import { useState } from "react";
import { QuizQuestion } from "@/components/QuizQuestion";
import { Button } from "@/components/ui/Button";
import { QuestionTiles } from "@/features/learning/components/QuestionTiles";
import { QuizHeader } from "@/features/learning/components/QuizHeader";
import { useMessages } from "@/i18n/LanguageProvider";
import type { LearnQuiz } from "@/types/learning";

interface QuizPreviewProps {
  sectionTitle: string;
  quiz: LearnQuiz;
}

/** What the course owner and admins see: the solution, and nothing to submit. */
export function QuizPreview({ sectionTitle, quiz }: QuizPreviewProps) {
  const { questions } = quiz;
  const { quiz: texts } = useMessages();
  const [questionIndex, setQuestionIndex] = useState(0);
  const question = questions.at(questionIndex);

  return (
    <>
      <QuizHeader sectionTitle={sectionTitle} quiz={quiz} />

      {question ? (
        <>
          <QuestionTiles
            count={questions.length}
            currentIndex={questionIndex}
            lastOpenIndex={questions.length - 1}
            isAnswered={() => false}
            onOpen={setQuestionIndex}
          />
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
          <div className="flex flex-wrap justify-between gap-3 border-t pt-5">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={questionIndex === 0}
              onClick={() => setQuestionIndex(questionIndex - 1)}
            >
              {texts.back}
            </Button>
            <Button
              type="button"
              size="lg"
              disabled={questionIndex === questions.length - 1}
              onClick={() => setQuestionIndex(questionIndex + 1)}
            >
              {texts.next}
            </Button>
          </div>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">{texts.empty}</p>
      )}
    </>
  );
}
