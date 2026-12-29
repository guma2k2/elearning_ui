"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormInput, FormTextarea } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import { useSaveQuizMutation } from "@/features/teach/api/curriculumApi";
import {
  quizSchema,
  type QuizFormValues,
} from "@/features/teach/schemas/curriculumSchemas";
import type { QuizItem } from "@/types/course";

interface QuizDialogProps {
  courseId: number;
  sectionId: number;
  quiz?: QuizItem;
  onClose: () => void;
}

export function QuizDialog({
  courseId,
  sectionId,
  quiz,
  onClose,
}: QuizDialogProps) {
  const saveMutation = useSaveQuizMutation(courseId);
  const { control, handleSubmit } = useForm<QuizFormValues>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      title: quiz?.title ?? "",
      description: quiz?.description ?? "",
      number: quiz?.number ?? 1,
    },
  });

  const onSave = (values: QuizFormValues) =>
    saveMutation.mutate(
      { id: quiz?.id, payload: { ...values, sectionId } },
      { onSuccess: onClose }
    );

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogHeader>
        <DialogTitle>{quiz ? "Edit quiz" : "Add quiz"}</DialogTitle>
      </DialogHeader>
      <form onSubmit={handleSubmit(onSave)} noValidate>
        <FieldGroup className="gap-4">
          <FormInput control={control} name="title" label="Title" />
          <FormInput
            control={control}
            name="number"
            label="Order number"
            type="number"
          />
          <FormTextarea
            control={control}
            name="description"
            label="Description"
            rows={3}
          />
        </FieldGroup>
        <DialogFooter>
          <Button type="submit" disabled={saveMutation.isPending}>
            Save quiz
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
