import { useRef, useState } from "react";
import { Plus, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  DeleteContentDialog,
  type DeletedQuestion,
} from "@/features/teach/components/editor/DeleteContentDialog";
import { QuestionForm } from "@/features/teach/components/editor/QuestionForm";
import { QuestionItem } from "@/features/teach/components/editor/QuestionItem";
import { QUESTION_FORM_ID } from "@/features/teach/openItem";
import { useMessages } from "@/i18n/LanguageProvider";
import { useUnsavedStore } from "@/store/unsavedStore";
import type { Question } from "@/types/course";

interface EditedQuestion {
  /** As it was opened. Left out for a new question. */
  question?: Question;
  /** Names it when the user leaves. */
  name: string;
}

interface QuizQuestionsProps {
  courseId: number;
  quizId: number;
  questions: Question[];
  isLocked: boolean;
  isBusy: boolean;
}

export function QuizQuestions({
  courseId,
  quizId,
  questions,
  isLocked,
  isBusy,
}: QuizQuestionsProps) {
  const { editor } = useMessages();
  const requestLeave = useUnsavedStore((state) => state.requestLeave);
  const [edited, setEdited] = useState<EditedQuestion | null>(null);
  const [deleted, setDeleted] = useState<DeletedQuestion | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const edit = (next: EditedQuestion) =>
    requestLeave(() => setEdited(next), [QUESTION_FORM_ID]);

  const closeForm = () => {
    setEdited(null);
    // The focused button is gone with the form.
    headingRef.current?.focus({ preventScroll: true });
  };

  const editedQuestion = edited?.question;
  const isEditedGone =
    editedQuestion && !questions.some(({ id }) => id === editedQuestion.id);
  // Someone else can delete the question that is edited here. Its form stays.
  const shown = isEditedGone ? [...questions, editedQuestion] : questions;

  const renderForm = ({ question, name }: EditedQuestion) => (
    <QuestionForm
      courseId={courseId}
      quizId={quizId}
      question={question}
      storedAnswers={
        questions.find(({ id }) => id === question?.id)?.answers ?? []
      }
      name={name}
      isDisabled={isLocked || isBusy}
      onSaved={closeForm}
      onCancel={() => requestLeave(closeForm, [QUESTION_FORM_ID])}
    />
  );

  return (
    <section className="mt-9 space-y-4 border-t pt-6">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
        <h3
          ref={headingRef}
          tabIndex={-1}
          className="text-base font-semibold outline-none"
        >
          {editor.questionCount(questions.length)}
        </h3>
        {!isLocked && !edited && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isBusy}
            onClick={() => edit({ name: editor.newQuestion })}
          >
            <Plus className="h-4 w-4" aria-hidden />
            {editor.addQuestion}
          </Button>
        )}
      </div>
      {questions.length === 0 && !edited && (
        <p className="flex items-start gap-2 text-warning-subtle-foreground">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {editor.noQuizQuestions}
        </p>
      )}
      {shown.map((question, index) => {
        const place = index + 1;
        return (
          <article key={question.id} className="rounded-xl border p-4">
            {edited && editedQuestion?.id === question.id ? (
              renderForm(edited)
            ) : (
              <QuestionItem
                question={question}
                place={place}
                isLocked={isLocked}
                isBusy={isBusy}
                onEdit={() =>
                  edit({ question, name: editor.questionPlace(place) })
                }
                onDelete={() =>
                  setDeleted({ type: "question", id: question.id, place })
                }
              />
            )}
          </article>
        );
      })}
      {edited && !editedQuestion && (
        <article className="rounded-xl border p-4">
          {renderForm(edited)}
        </article>
      )}
      {deleted && (
        <DeleteContentDialog
          courseId={courseId}
          content={deleted}
          onDeleted={() => headingRef.current?.focus({ preventScroll: true })}
          onClose={() => setDeleted(null)}
        />
      )}
    </section>
  );
}
