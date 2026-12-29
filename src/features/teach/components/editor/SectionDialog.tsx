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
import { useSaveSectionMutation } from "@/features/teach/api/curriculumApi";
import {
  sectionSchema,
  type SectionFormValues,
} from "@/features/teach/schemas/curriculumSchemas";
import type { AdminCourse, Section } from "@/types/course";

interface SectionDialogProps {
  course: AdminCourse;
  section?: Section;
  onClose: () => void;
}

export function SectionDialog({
  course,
  section,
  onClose,
}: SectionDialogProps) {
  const saveMutation = useSaveSectionMutation(course.id);
  const { control, handleSubmit } = useForm<SectionFormValues>({
    resolver: zodResolver(sectionSchema),
    defaultValues: {
      title: section?.title ?? "",
      objective: section?.objective ?? "",
      number: section?.number ?? course.sections.length + 1,
    },
  });

  const onSave = (values: SectionFormValues) =>
    saveMutation.mutate(
      { id: section?.id, payload: { ...values, courseId: course.id } },
      { onSuccess: onClose }
    );

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogHeader>
        <DialogTitle>{section ? "Edit section" : "Add section"}</DialogTitle>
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
            name="objective"
            label="Objective"
            rows={2}
          />
        </FieldGroup>
        <DialogFooter>
          <Button type="submit" disabled={saveMutation.isPending}>
            Save section
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
