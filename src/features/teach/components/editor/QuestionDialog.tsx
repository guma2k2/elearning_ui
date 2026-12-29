"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  FormCheckbox,
  FormInput,
  FormSelect,
  FormTextarea,
} from "@/components/Form";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import { useSaveQuestionMutation } from "@/features/teach/api/curriculumApi";
import {
  questionSchema,
  type QuestionFormValues,
} from "@/features/teach/schemas/curriculumSchemas";

const QUESTION_TYPES = [
  { value: "SINGLE_CHOICE", label: "Single choice (1 correct answer)" },
  { value: "MULTIPLE_CHOICE", label: "Multiple choice (2 or more)" },
] as const;

const ANSWER_LABELS = [
  "Answer A",
  "Answer B",
  "Answer C (optional)",
  "Answer D (optional)",
] as const;

interface QuestionDialogProps {
  courseId: number;
  quizId: number;
  onClose: () => void;
}

export function QuestionDialog({
  courseId,
  quizId,
  onClose,
}: QuestionDialogProps) {
  const saveMutation = useSaveQuestionMutation(courseId);
  const { control, handleSubmit } = useForm<QuestionFormValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      title: "",
      type: "SINGLE_CHOICE",
      answers: ANSWER_LABELS.map(() => ({ answerText: "", correct: false })),
    },
  });

  const onSave = (values: QuestionFormValues) =>
    saveMutation.mutate(
      {
        payload: {
          ...values,
          quizId,
          answers: values.answers.filter(({ answerText }) => answerText !== ""),
        },
      },
      { onSuccess: onClose }
    );

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogHeader>
        <DialogTitle>Add quiz question</DialogTitle>
      </DialogHeader>
      <form onSubmit={handleSubmit(onSave)} noValidate>
        <FieldGroup className="gap-4">
          <FormTextarea
            control={control}
            name="title"
            label="Question"
            rows={2}
          />
          <FormSelect
            control={control}
            name="type"
            label="Type"
            options={QUESTION_TYPES}
          />
          {ANSWER_LABELS.map((label, index) => (
            <div key={label} className="space-y-2">
              <FormInput
                control={control}
                name={`answers.${index}.answerText`}
                label={label}
              />
              <FormCheckbox
                control={control}
                name={`answers.${index}.correct`}
                label="Correct"
              />
            </div>
          ))}
        </FieldGroup>
        <DialogFooter>
          <Button type="submit" disabled={saveMutation.isPending}>
            Save question
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
