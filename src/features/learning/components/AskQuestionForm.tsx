import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormInput, FormTextarea } from "@/components/Form";
import { SubmitButton } from "@/components/SubmitButton";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FieldGroup } from "@/components/ui/Field";
import { useCreateQuestionMutation } from "@/features/learning/api/learningApi";
import { useSubmitOnce } from "@/features/learning/hooks/useSubmitOnce";
import {
  MAX_QUESTION_TITLE_LENGTH,
  MAX_QUESTION_TEXT_LENGTH,
  questionLectureSchema,
  type QuestionLectureFormValues,
} from "@/features/learning/schemas/learningSchemas";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";

interface AskQuestionFormProps {
  lectureId: number;
  onClose: () => void;
}

export function AskQuestionForm({ lectureId, onClose }: AskQuestionFormProps) {
  const { apiErrors, common, questions: texts } = useMessages();
  const { mutate, error, isPending } = useCreateQuestionMutation();
  const submitOnce = useSubmitOnce(isPending);
  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<QuestionLectureFormValues>({
    resolver: zodResolver(questionLectureSchema),
    defaultValues: { title: "", description: "" },
  });

  const onSubmit = ({ title, description }: QuestionLectureFormValues) =>
    submitOnce(() =>
      mutate(
        { lectureId, title, description: description || undefined },
        { onSuccess: onClose }
      )
    );

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4 rounded-xl border p-5"
    >
      <FieldGroup className="gap-4">
        <FormInput
          control={control}
          name="title"
          label={texts.title}
          placeholder={texts.titlePlaceholder}
          maxLength={MAX_QUESTION_TITLE_LENGTH}
          autoFocus
        />
        <FormTextarea
          control={control}
          name="description"
          label={texts.details}
          placeholder={texts.detailsPlaceholder}
          rows={3}
          maxLength={MAX_QUESTION_TEXT_LENGTH}
        />
      </FieldGroup>
      {error && (
        <Alert
          variant="destructive"
          title={getApiErrorMessage(error, common.saveFailed, apiErrors)}
        />
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="lg"
          onClick={onClose}
          disabled={isPending}
        >
          {common.cancel}
        </Button>
        <SubmitButton isPending={isPending} disabled={!isValid}>
          {texts.post}
        </SubmitButton>
      </div>
    </form>
  );
}
