import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { QuizQuestion } from "@/components/QuizQuestion";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  isQuizChangedError,
  useSubmitQuizMutation,
} from "@/features/learning/api/learningApi";
import { QuestionTiles } from "@/features/learning/components/QuestionTiles";
import { QuizHeader } from "@/features/learning/components/QuizHeader";
import { QuizResult } from "@/features/learning/components/QuizResult";
import { useSubmitOnce } from "@/features/learning/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { LearnQuestion, LearnQuiz } from "@/types/learning";

interface QuizPlayerProps {
  slug: string;
  sectionTitle: string;
  quiz: LearnQuiz;
  onPreviousLesson: (() => void) | undefined;
  onNextLesson: (() => void) | undefined;
}

export function QuizPlayer({
  slug,
  sectionTitle,
  quiz,
  onPreviousLesson,
  onNextLesson,
}: QuizPlayerProps) {
  const { questions } = quiz;
  const { apiErrors, quiz: texts } = useMessages();
  const submitMutation = useSubmitQuizMutation(slug, quiz.id);
  const submitOnce = useSubmitOnce(submitMutation.isPending);
  const titleRef = useRef<HTMLHeadingElement>(null);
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
    titleRef.current?.focus();
  };

  const header = (
    <QuizHeader sectionTitle={sectionTitle} quiz={quiz} titleRef={titleRef} />
  );

  if (submitMutation.data) {
    return (
      <>
        {header}
        <QuizResult
          quiz={quiz}
          result={submitMutation.data}
          getChosenIds={getChosenIds}
          onRetry={handleRestart}
          onPreviousLesson={onPreviousLesson}
          onNextLesson={onNextLesson}
        />
      </>
    );
  }

  if (questions.length === 0) {
    return (
      <>
        {header}
        <p className="text-sm text-muted-foreground">{texts.empty}</p>
      </>
    );
  }

  const isAnswered = (question: LearnQuestion) =>
    getChosenIds(question).length > 0;
  const lastIndex = questions.length - 1;
  const answeredCount = questions.filter(isAnswered).length;
  const isComplete = answeredCount === questions.length;
  const lastOpenIndex = isComplete
    ? lastIndex
    : questions.findIndex((question) => !isAnswered(question));
  const currentIndex = Math.min(questionIndex, lastOpenIndex);
  const question = questions[currentIndex];
  const { error, isPending } = submitMutation;

  const handleSubmit = () =>
    submitMutation.mutate(
      {
        answers: questions.map((item) => ({
          questionId: item.id,
          answerIds: getChosenIds(item),
        })),
      },
      { onSuccess: () => titleRef.current?.focus() }
    );

  return (
    <>
      {header}
      <QuestionTiles
        count={questions.length}
        currentIndex={currentIndex}
        lastOpenIndex={lastOpenIndex}
        isAnswered={(index) => isAnswered(questions[index])}
        onOpen={setQuestionIndex}
        disabled={isPending}
      >
        <span className="ml-auto tabular-nums text-muted-foreground">
          {texts.answered(answeredCount, questions.length)}
        </span>
      </QuestionTiles>

      <QuizQuestion
        key={question.id}
        id={question.id}
        title={question.title}
        type={question.type}
        answers={question.answers.map(({ id, answerText }) => ({
          id,
          text: answerText,
        }))}
        selectedIds={getChosenIds(question)}
        onChange={(ids) =>
          setChosenIds((prev) => ({ ...prev, [question.id]: ids }))
        }
        disabled={isPending}
      />

      {error && (
        <Alert
          variant="destructive"
          title={
            isQuizChangedError(error)
              ? texts.changed
              : getApiErrorMessage(error, texts.submitFailed, apiErrors)
          }
        />
      )}

      <div className="flex flex-wrap justify-between gap-3 border-t pt-5">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => setQuestionIndex(currentIndex - 1)}
          disabled={currentIndex === 0 || isPending}
        >
          {texts.back}
        </Button>
        {currentIndex === lastIndex ? (
          <Button
            type="button"
            size="lg"
            onClick={() => submitOnce(handleSubmit)}
            disabled={!isComplete || isPending}
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {texts.submit}
          </Button>
        ) : (
          <Button
            type="button"
            size="lg"
            onClick={() => setQuestionIndex(currentIndex + 1)}
            disabled={!isAnswered(question)}
          >
            {texts.next}
          </Button>
        )}
      </div>
    </>
  );
}
