import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { FormTextarea } from "@/components/Form";
import { FormRadioGroup } from "@/components/FormRadioGroup";
import { Button } from "@/components/ui/Button";
import { FieldError, FieldGroup } from "@/components/ui/Field";
import {
  AnswerNotDeletedError,
  useSaveQuestionMutation,
} from "@/features/teach/api/curriculumApi";
import { AnswersField } from "@/features/teach/components/editor/AnswersField";
import { QUESTION_FORM_ID } from "@/features/teach/openItem";
import {
  MAX_QUESTION_TEXT_LENGTH,
  createQuestionSchema,
  type QuestionFormValues,
} from "@/features/teach/schemas/curriculumSchemas";
import { sortAnswers } from "@/utils/sortAnswers";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { Answer, Question } from "@/types/course";

function toFormValues({ title, type, answers }: Question): QuestionFormValues {
  return {
    title,
    type,
    answers: sortAnswers(answers).map(({ reason, ...answer }) => ({
      ...answer,
      reason: reason ?? "",
    })),
  };
}

const NEW_QUESTION: QuestionFormValues = {
  title: "",
  type: "SINGLE_CHOICE",
  answers: [
    { answerText: "", reason: "", correct: false },
    { answerText: "", reason: "", correct: false },
  ],
};

interface QuestionFormProps {
  courseId: number;
  quizId: number;
  /** As it was opened. Left out for a new question. */
  question?: Question;
  /** The answers as they are stored now. */
  storedAnswers: Answer[];
  /** Such as "Question 2". */
  name: string;
  isDisabled: boolean;
  onSaved: () => void;
  onCancel: () => void;
}

export function QuestionForm({
  courseId,
  quizId,
  question,
  storedAnswers,
  name,
  isDisabled,
  onSaved,
  onCancel,
}: QuestionFormProps) {
  const messages = useMessages();
  const { apiErrors, common, editor } = messages;
  const { mutate, error, isPending } = useSaveQuestionMutation(courseId);
  const submitOnce = useSubmitOnce(isPending);
  const [removedIds, setRemovedIds] = useState<number[]>([]);
  const { control, formState, getValues, handleSubmit, reset, setValue } =
    useForm<QuestionFormValues>({
      resolver: zodResolver(createQuestionSchema(messages)),
      defaultValues: question ? toFormValues(question) : NEW_QUESTION,
    });
  const type = useWatch({ control, name: "type" });
  useUnsavedChanges(formState.isDirty ? name : null, QUESTION_FORM_ID);

  /** Only one answer can stay right, so the first one does. */
  const keepOneRight = () => {
    const answers = getValues("answers");
    const firstRight = answers.findIndex(({ correct }) => correct);
    setValue(
      "answers",
      answers.map((answer, index) => ({
        ...answer,
        correct: index === firstRight,
      })),
      { shouldDirty: true, shouldValidate: formState.isSubmitted }
    );
  };

  const onSubmit = (values: QuestionFormValues) =>
    submitOnce(() =>
      mutate(
        {
          id: question?.id,
          payload: { ...values, quizId },
          // Someone else can have deleted one of them meanwhile.
          removedAnswers: storedAnswers.filter(({ id }) =>
            removedIds.includes(id)
          ),
        },
        {
          onSuccess: () => {
            toast.success(editor.questionSaved);
            onSaved();
          },
          onError: (reason) => {
            if (reason instanceof AnswerNotDeletedError) {
              reset(toFormValues(reason.stored));
              setRemovedIds([]);
            }
          },
        }
      )
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <fieldset disabled={isDisabled} className="min-w-0">
        <FieldGroup className="gap-5">
          <FormTextarea
            control={control}
            name="title"
            label={editor.questionText}
            rows={2}
            maxLength={MAX_QUESTION_TEXT_LENGTH}
            autoFocus
            className="field-sizing-content min-h-16 scroll-mt-32"
          />
          <FormRadioGroup
            control={control}
            name="type"
            label={editor.studentsChoose}
            orientation="horizontal"
            options={[
              { value: "SINGLE_CHOICE", label: editor.oneAnswer },
              { value: "MULTIPLE_CHOICE", label: editor.severalAnswers },
            ]}
            onChange={(chosen) => {
              if (chosen === "SINGLE_CHOICE") keepOneRight();
            }}
          />
          <AnswersField
            control={control}
            type={type}
            onRemoveStored={(answerId) =>
              setRemovedIds([...removedIds, answerId])
            }
          />
        </FieldGroup>
      </fieldset>
      {error && (
        <FieldError>
          {error instanceof AnswerNotDeletedError
            ? editor.answerNotDeleted
            : getApiErrorMessage(error, common.saveFailed, apiErrors)}
        </FieldError>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={isDisabled}>
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {editor.saveQuestion}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={onCancel}
        >
          {common.cancel}
        </Button>
      </div>
    </form>
  );
}
