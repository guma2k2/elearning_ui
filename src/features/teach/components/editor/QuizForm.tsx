import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, TriangleAlert } from "lucide-react";
import { FormInput, FormTextarea } from "@/components/Form";
import { SettingsFooter } from "@/components/settings/SettingsSection";
import { Button } from "@/components/ui/Button";
import { FieldGroup } from "@/components/ui/Field";
import { useSaveQuizMutation } from "@/features/teach/api/curriculumApi";
import { QuestionDialog } from "@/features/teach/components/editor/QuestionDialog";
import { KEEP_TYPED, REPLACE_TYPED } from "@/features/teach/formReset";
import { OPEN_ITEM_ID } from "@/features/teach/openItem";
import {
  MAX_CONTENT_TITLE_LENGTH,
  MAX_QUIZ_DESCRIPTION_LENGTH,
  createQuizSchema,
  type QuizFormValues,
} from "@/features/teach/schemas/curriculumSchemas";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { EnglishContent } from "@/i18n/EnglishContent";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { QuizItem } from "@/types/course";

interface QuizFormProps {
  courseId: number;
  sectionId: number;
  /** Left out for a new quiz. */
  quiz?: QuizItem;
  isLocked: boolean;
  isBusy: boolean;
  onCreated: (quiz: QuizItem) => void;
}

export function QuizForm({
  courseId,
  sectionId,
  quiz,
  isLocked,
  isBusy,
  onCreated,
}: QuizFormProps) {
  const messages = useMessages();
  const { apiErrors, editor, settings } = messages;
  const { mutate, error, isPending, isSuccess } = useSaveQuizMutation(courseId);
  const submitOnce = useSubmitOnce(isPending);
  const { control, formState, handleSubmit, reset } = useForm<QuizFormValues>({
    resolver: zodResolver(createQuizSchema(messages)),
    values: {
      itemTitle: quiz?.title ?? "",
      quizDescription: quiz?.description ?? "",
    },
    resetOptions: KEEP_TYPED,
  });
  useUnsavedChanges(
    formState.isDirty ? (quiz?.title ?? editor.newQuiz) : null,
    OPEN_ITEM_ID
  );

  const onSubmit = (values: QuizFormValues) =>
    submitOnce(() =>
      mutate(
        {
          id: quiz?.id,
          sectionId,
          title: values.itemTitle,
          description: values.quizDescription,
        },
        {
          onSuccess: (saved) => {
            reset(values, REPLACE_TYPED);
            if (!quiz) onCreated(saved);
          },
        }
      )
    );

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <fieldset disabled={isLocked || isBusy} className="min-w-0">
          <FieldGroup className="gap-5">
            <FormInput
              control={control}
              name="itemTitle"
              label={editor.itemTitle}
              maxLength={MAX_CONTENT_TITLE_LENGTH}
              className="scroll-mt-32"
            />
            <FormTextarea
              control={control}
              name="quizDescription"
              label={editor.quizDescription}
              rows={2}
              maxLength={MAX_QUIZ_DESCRIPTION_LENGTH}
            />
          </FieldGroup>
        </fieldset>
        <div className="mt-5">
          <SettingsFooter
            submitLabel={quiz ? editor.saveQuiz : editor.addQuiz}
            isPending={isPending}
            disabled={isBusy}
            isHidden={isLocked}
            error={
              error
                ? getApiErrorMessage(error, settings.saveFailed, apiErrors)
                : undefined
            }
            savedText={
              isSuccess && !formState.isDirty ? settings.saved : undefined
            }
          />
        </div>
      </form>
      {quiz && (
        <QuizQuestions
          courseId={courseId}
          quizId={quiz.id}
          count={quiz.questions?.length ?? 0}
          canAdd={!isLocked && !isBusy}
        />
      )}
    </>
  );
}

interface QuizQuestionsProps {
  courseId: number;
  quizId: number;
  count: number;
  canAdd: boolean;
}

function QuizQuestions({
  courseId,
  quizId,
  count,
  canAdd,
}: QuizQuestionsProps) {
  const { editor } = useMessages();
  const [isAdding, setIsAdding] = useState(false);

  return (
    <section className="mt-9 space-y-4 border-t pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-semibold">
          {editor.questionCount(count)}
        </h3>
        {canAdd && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsAdding(true)}
          >
            <Plus className="h-4 w-4" aria-hidden />
            {editor.addQuestion}
          </Button>
        )}
      </div>
      {count === 0 && (
        <p className="flex items-start gap-2 text-warning-subtle-foreground">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {editor.noQuizQuestions}
        </p>
      )}
      {isAdding && (
        <EnglishContent>
          <QuestionDialog
            courseId={courseId}
            quizId={quizId}
            onClose={() => setIsAdding(false)}
          />
        </EnglishContent>
      )}
    </section>
  );
}
