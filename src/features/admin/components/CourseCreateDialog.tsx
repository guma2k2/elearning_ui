"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { FormCheckbox, FormInput, FormSelect } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import { useCreateCourseMutation } from "@/features/admin/api/adminApi";
import { useCategoryOptions } from "@/features/admin/hooks/useCategoryOptions";
import {
  courseCreateSchema,
  type CourseCreateFormValues,
} from "@/features/admin/schemas/adminSchemas";
import { COURSE_LEVELS, DEFAULT_COURSE_LEVEL } from "@/utils/constants";

export function CourseCreateDialog({ onClose }: { onClose: () => void }) {
  const createMutation = useCreateCourseMutation();
  const categoryOptions = useCategoryOptions();
  const { control, handleSubmit } = useForm<CourseCreateFormValues>({
    resolver: zodResolver(courseCreateSchema),
    defaultValues: {
      title: "",
      categoryId: "",
      level: DEFAULT_COURSE_LEVEL,
      price: 0,
      free: false,
    },
  });

  const onCreate = (values: CourseCreateFormValues) =>
    createMutation.mutate(
      {
        ...values,
        categoryId: Number(values.categoryId),
        price: values.free ? 0 : values.price,
      },
      { onSuccess: onClose }
    );

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogHeader>
        <DialogTitle>Create course</DialogTitle>
      </DialogHeader>
      <form onSubmit={handleSubmit(onCreate)} noValidate>
        <FieldGroup className="gap-4">
          <FormInput control={control} name="title" label="Course title" />
          <FormSelect
            control={control}
            name="categoryId"
            label="Category"
            placeholder="Select category"
            options={categoryOptions}
          />
          <FormSelect
            control={control}
            name="level"
            label="Level"
            options={COURSE_LEVELS}
          />
          <FormInput
            control={control}
            name="price"
            label="Price (VND)"
            type="number"
          />
          <FormCheckbox control={control} name="free" label="Free course" />
        </FieldGroup>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            Create
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
