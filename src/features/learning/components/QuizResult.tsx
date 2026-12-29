import { CircleCheck, CircleMinus, CircleX } from "lucide-react";
import { QuizQuestion } from "@/components/QuizQuestion";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";
import type {
  LearnQuestion,
  LearnQuiz,
  QuestionResult,
  QuizAttemptResult,
} from "@/types/learning";

interface QuizResultProps {
  quiz: LearnQuiz;
  result: QuizAttemptResult;
  getChosenIds: (question: LearnQuestion) => number[];
  onRetry: () => void;
  /** Left out in the first lesson. */
  onPreviousLesson: (() => void) | undefined;
  /** Left out in the last lesson. */
  onNextLesson: (() => void) | undefined;
}

export function QuizResult({
  quiz,
  result,
  getChosenIds,
  onRetry,
  onPreviousLesson,
  onNextLesson,
}: QuizResultProps) {
  const { learning, quiz: texts } = useMessages();
  const { passed, finished, score, correctCount, questionCount } = result;
  const gradedQuestions = quiz.questions.map((question) => ({
    question,
    // The API leaves out the questions that it does not grade.
    questionResult: result.questions.find(
      ({ questionId }) => questionId === question.id
    ),
  }));

  return (
    <>
      <Alert
        variant={passed ? "success" : "warning"}
        title={texts.score(score, correctCount, questionCount)}
      >
        {passed
          ? texts.passedText
          : finished
            ? texts.failedAgainText
            : texts.failedText}
      </Alert>

      {finished ? (
        <ol className="space-y-9">
          {gradedQuestions.map(({ question, questionResult }) => (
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
                <p className="text-sm text-muted-foreground">
                  {texts.notGraded}
                </p>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <div className="text-sm">
          <h2 className="pb-2 text-base font-semibold">{texts.yourAnswers}</h2>
          <ol>
            {gradedQuestions.map(({ question, questionResult }) => (
              <li
                key={question.id}
                className="flex items-start gap-3 border-t py-3.5"
              >
                <Grade result={questionResult} title={question.title} />
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="flex flex-wrap justify-between gap-3 border-t pt-5">
        {finished ? (
          <>
            <Button type="button" variant="outline" size="lg" onClick={onRetry}>
              {texts.tryAgain}
            </Button>
            {onNextLesson && (
              <Button type="button" size="lg" onClick={onNextLesson}>
                {learning.nextLesson}
              </Button>
            )}
          </>
        ) : (
          <>
            {onPreviousLesson && (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={onPreviousLesson}
              >
                {texts.backToLesson}
              </Button>
            )}
            <Button
              type="button"
              size="lg"
              onClick={onRetry}
              className="ml-auto"
            >
              {texts.tryAgain}
            </Button>
          </>
        )}
      </div>
    </>
  );
}

interface GradeProps {
  result: QuestionResult | undefined;
  title: string;
}

function Grade({ result, title }: GradeProps) {
  const { quiz: texts } = useMessages();
  const { Icon, color, word } = !result
    ? {
        Icon: CircleMinus,
        color: "text-muted-foreground",
        word: texts.notGraded,
      }
    : result.correct
      ? { Icon: CircleCheck, color: "text-success", word: texts.right }
      : { Icon: CircleX, color: "text-destructive", word: texts.wrong };

  return (
    <>
      <Icon className={`h-5 w-5 shrink-0 ${color}`} aria-hidden />
      <span className="min-w-0 flex-1 whitespace-pre-line break-words">
        {title}
      </span>
      <span className="shrink-0 font-medium">{word}</span>
    </>
  );
}
