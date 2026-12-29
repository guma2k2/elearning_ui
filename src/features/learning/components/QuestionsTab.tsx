import { useState } from "react";
import { Loader2 } from "lucide-react";
import { LinkedQuestionPanel } from "@/components/LinkedQuestionPanel";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Button } from "@/components/ui/Button";
import {
  useLectureQuestionsQuery,
  type QuestionScope,
} from "@/features/learning/api/learningApi";
import { AskQuestionForm } from "@/features/learning/components/AskQuestionForm";
import { QuestionCard } from "@/features/learning/components/QuestionCard";
import { FilterChips } from "@/components/FilterChips";
import type { LinkedQuestion } from "@/hooks/useLinkedQuestion";
import { useMessages } from "@/i18n/LanguageProvider";
import { useIsStudent } from "@/store/authStore";
import { joinPages } from "@/utils/pages";

interface QuestionsTabProps {
  courseId: number;
  /** Left out in a course without lessons. */
  sectionId: number | undefined;
  /** Left out in a quiz. */
  lectureId: number | undefined;
  /** Shown before the others. */
  linkedQuestion: LinkedQuestion | null;
}

export function QuestionsTab({
  courseId,
  sectionId,
  lectureId,
  linkedQuestion,
}: QuestionsTabProps) {
  const { learning, questions: texts } = useMessages();
  const isStudent = useIsStudent();
  const [selectedScope, setSelectedScope] = useState<QuestionScope>("lecture");
  // Another lesson closes the form, because the question belongs to this one.
  const [askingLectureId, setAskingLectureId] = useState<number>();

  const scopes = [
    { value: "lecture", label: learning.thisLesson, id: lectureId },
    { value: "section", label: learning.thisSection, id: sectionId },
    { value: "course", label: learning.wholeCourse, id: courseId },
  ] as const;
  const options = scopes.flatMap(({ id, ...option }) =>
    id === undefined ? [] : [{ ...option, id }]
  );
  const scope =
    options.find(({ value }) => value === selectedScope) ?? options[0];
  const questionsQuery = useLectureQuestionsQuery(scope.value, scope.id);
  const isLinkedFound = linkedQuestion?.status === "found";
  const questions = joinPages(questionsQuery.data?.pages).filter(
    ({ id }) => !isLinkedFound || id !== linkedQuestion.question.id
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <FilterChips
          label={texts.scope}
          options={options}
          value={scope.value}
          onChange={setSelectedScope}
        />
        {isStudent &&
          lectureId !== undefined &&
          askingLectureId !== lectureId && (
            <Button type="button" onClick={() => setAskingLectureId(lectureId)}>
              {texts.ask}
            </Button>
          )}
      </div>

      {lectureId !== undefined && askingLectureId === lectureId && (
        <AskQuestionForm
          lectureId={lectureId}
          onClose={() => setAskingLectureId(undefined)}
        />
      )}

      {linkedQuestion && (
        <LinkedQuestionPanel linked={linkedQuestion}>
          {(question) => <QuestionCard key={question.id} question={question} />}
        </LinkedQuestionPanel>
      )}

      {questionsQuery.isPending ? (
        <ListCardsSkeleton count={3} />
      ) : questionsQuery.isLoadingError ? (
        <LoadErrorAlert
          title={texts.loadFailed}
          onRetry={questionsQuery.refetch}
        />
      ) : questions.length === 0 ? (
        !isLinkedFound && (
          <p className="text-sm text-muted-foreground">{texts.empty}</p>
        )
      ) : (
        <ul className="space-y-5">
          {questions.map((question) => (
            <QuestionCard key={question.id} question={question} />
          ))}
        </ul>
      )}

      {questionsQuery.isFetchNextPageError ? (
        <LoadErrorAlert
          title={texts.loadFailed}
          onRetry={questionsQuery.fetchNextPage}
        />
      ) : (
        questionsQuery.hasNextPage && (
          <Button
            type="button"
            variant="outline"
            onClick={() => questionsQuery.fetchNextPage()}
            disabled={questionsQuery.isFetchingNextPage}
          >
            {questionsQuery.isFetchingNextPage && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            {texts.loadMore}
          </Button>
        )
      )}
    </div>
  );
}
