import { useState } from "react";
import { Loader2 } from "lucide-react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { useCourseQuestionsQuery } from "@/features/teach/api/questionsApi";
import { StudentQuestion } from "@/features/teach/components/editor/StudentQuestion";
import { useMessages } from "@/i18n/LanguageProvider";
import { useUnsavedStore } from "@/store/unsavedStore";
import type { AdminCourse, Section } from "@/types/course";
import type { LectureRef } from "@/types/learning";
import { joinPages } from "@/utils/pages";

function getLessonName(sections: Section[], lecture: LectureRef): string {
  const sectionIndex = sections.findIndex(({ id }) => id === lecture.sectionId);
  const itemIndex = sections[sectionIndex]?.curriculums.findIndex(
    ({ id, type }) => type === "lecture" && id === lecture.id
  );
  // A lesson that was added after this page was opened has no number yet.
  return itemIndex === undefined || itemIndex === -1
    ? lecture.title
    : `${sectionIndex + 1}.${itemIndex + 1} ${lecture.title}`;
}

interface StudentQuestionsProps {
  course: AdminCourse;
  isOpen: boolean;
}

export function StudentQuestions({ course, isOpen }: StudentQuestionsProps) {
  const { editor, questions: texts } = useMessages();
  const requestLeave = useUnsavedStore((state) => state.requestLeave);
  const [sectionId, setSectionId] = useState<number>();
  const questionsQuery = useCourseQuestionsQuery(course.id, sectionId, isOpen);
  const questions = joinPages(questionsQuery.data?.pages);

  const renderQuestions = () => {
    if (questionsQuery.isPending) return <ListCardsSkeleton count={3} />;
    if (questionsQuery.isLoadingError) {
      return (
        <LoadErrorAlert
          title={texts.loadFailed}
          onRetry={questionsQuery.refetch}
        />
      );
    }
    if (questions.length === 0) {
      return sectionId === undefined ? (
        <div className="space-y-1 py-10 text-center">
          <h2 className="text-lg font-semibold">{editor.noQuestionsTitle}</h2>
          <p className="text-muted-foreground">{editor.noQuestionsText}</p>
        </div>
      ) : (
        <p className="text-muted-foreground">{editor.noSectionQuestions}</p>
      );
    }
    return (
      <ul className="space-y-5">
        {questions.map((question) => (
          <StudentQuestion
            key={question.id}
            courseId={course.id}
            question={question}
            lessonName={getLessonName(course.sections, question.lecture)}
          />
        ))}
      </ul>
    );
  };

  return (
    <div className="max-w-[720px] space-y-5">
      {(questions.length > 0 || sectionId !== undefined) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-muted-foreground">{editor.newestFirst}</p>
          <div className="w-[200px]">
            <Select
              aria-label={editor.section}
              value={sectionId ?? ""}
              onChange={({ target }) => {
                // Read now: the field shows the old section again while it asks.
                const chosenId = target.value ? Number(target.value) : undefined;
                requestLeave(() => setSectionId(chosenId));
              }}
              options={[
                { value: "", label: editor.allSections },
                ...course.sections.map(({ id, title }, index) => ({
                  value: String(id),
                  label: `${index + 1}. ${title}`,
                })),
              ]}
            />
          </div>
        </div>
      )}
      {renderQuestions()}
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
