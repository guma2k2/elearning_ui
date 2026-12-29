import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormInput, FormTextarea } from "@/components/Form";
import { SettingsFooter } from "@/components/settings/SettingsSection";
import { FieldGroup } from "@/components/ui/Field";
import { useSaveQuizMutation } from "@/features/teach/api/curriculumApi";
import { QuizQuestions } from "@/features/teach/components/editor/QuizQuestions";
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
          questions={quiz.questions ?? []}
          isLocked={isLocked}
          isBusy={isBusy}
        />
      )}
    </>
  );
}
