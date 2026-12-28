"use client";

import { useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import {
  FormCheckbox,
  FormInput,
  FormSelect,
  FormTextarea,
} from "@/components/Form";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { FieldGroup } from "@/components/ui/Field";
import { useUpdateCourseMutation } from "@/features/admin/api/adminApi";
import { useCategoryOptions } from "@/features/admin/hooks/useCategoryOptions";
import {
  courseLandingSchema,
  type CourseLandingFormValues,
} from "@/features/admin/schemas/adminSchemas";
import type { AdminCourse } from "@/types/course";
import { COURSE_LEVELS, DEFAULT_COURSE_LEVEL } from "@/utils/constants";

export function LandingPageTab({
  course,
  readOnly,
}: {
  course: AdminCourse;
  readOnly: boolean;
}) {
  const updateMutation = useUpdateCourseMutation(course.id);
  const categoryOptions = useCategoryOptions(course);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<CourseLandingFormValues>({
    resolver: zodResolver(courseLandingSchema),
    values: {
      title: course.title,
      headline: course.headline ?? "",
      description: course.description ?? "",
      level: course.level || DEFAULT_COURSE_LEVEL,
      categoryId: String(course.categoryId),
      price: course.price,
      free: course.free,
    },
    resetOptions: { keepDirtyValues: true },
  });

  const onSave = (values: CourseLandingFormValues) => {
    updateMutation.mutate(
      {
        imageFile: imageInputRef.current?.files?.[0],
        payload: {
          ...values,
          categoryId: Number(values.categoryId),
          price: values.free ? 0 : values.price,
          objectives: course.objectives,
          requirements: course.requirements,
          targetAudiences: course.targetAudiences,
        },
      },
      {
        onSuccess: () => {
          form.reset(values);
          if (imageInputRef.current) imageInputRef.current.value = "";
        },
      }
    );
  };

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle className="text-lg">Course Landing Page</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(event) => void form.handleSubmit(onSave)(event)}
          noValidate
        >
          <fieldset disabled={readOnly}>
            <FieldGroup className="gap-4">
              <FormInput control={form.control} name="title" label="Title" />
              <FormInput
                control={form.control}
                name="headline"
                label="Headline"
              />
              <FormTextarea
                control={form.control}
                name="description"
                label="Description"
                rows={5}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <FormSelect
                  control={form.control}
                  name="level"
                  label="Level"
                  options={COURSE_LEVELS}
                />
                <FormInput
                  control={form.control}
                  name="price"
                  label="Price (VND)"
                  type="number"
                />
              </div>
              <FormSelect
                control={form.control}
                name="categoryId"
                label="Category"
                options={categoryOptions}
              />
              <FormCheckbox
                control={form.control}
                name="free"
                label="Free course"
              />
              <div className="space-y-1.5">
                <label htmlFor="course-image" className="text-sm font-medium">
                  Cover image (optional)
                </label>
                <input
                  id="course-image"
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border file:border-input file:bg-background file:px-3 file:py-1.5 file:text-xs file:font-medium"
                />
              </div>
              <div>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Save landing page
                </Button>
              </div>
            </FieldGroup>
          </fieldset>
        </form>
      </CardContent>
    </Card>
  );
}
