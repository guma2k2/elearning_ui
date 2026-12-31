import { useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PriceFields } from "@/components/courses/PriceFields";
import { FormInput, FormSelect, FormTextarea } from "@/components/Form";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { SettingsFooter } from "@/components/settings/SettingsSection";
import { FieldGroup } from "@/components/ui/Field";
import { useUpdateCourseMutation } from "@/features/teach/api/editorApi";
import { CourseCardPreview } from "@/features/teach/components/editor/CourseCardPreview";
import { CoverPicker } from "@/features/teach/components/editor/CoverPicker";
import { KEEP_TYPED, REPLACE_TYPED } from "@/features/teach/formReset";
import {
  MAX_LINE_LENGTH,
  createCoursePageSchema,
  type CoursePageFormValues,
} from "@/features/teach/schemas/teachSchemas";
import { useParentCategoriesQuery } from "@/hooks/useParentCategoriesQuery";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import type { AdminCourse } from "@/types/course";
import { toCategoryOptions } from "@/utils/categoryOptions";
import { COURSE_LEVEL_VALUES, DEFAULT_COURSE_LEVEL } from "@/utils/constants";
import { MAX_COURSE_TITLE_LENGTH } from "@/utils/courseSchemas";
import type { ChosenPhoto } from "@/utils/media";

const isTitleTaken = (error: unknown) =>
  getApiErrorCode(error) === API_ERROR_CODES.COURSE_TITLE_DUPLICATED;

/** Lists the visible categories, and also the current one of the course when it is hidden. */
function useCategoryChoice({ categoryId, breadcrumb }: AdminCourse) {
  const { editor } = useMessages();
  const { data, isLoadingError, refetch } = useParentCategoriesQuery();
  const options = toCategoryOptions(data ?? []);
  const current = String(categoryId);

  if (!options.some(({ value }) => value === current)) {
    // Without a parent, the breadcrumb starts with "-".
    const name = breadcrumb.replace(/^-/, "");
    options.push({
      value: current,
      label: data ? editor.hiddenCategory(name) : name,
    });
  }
  return { options, isLoadingError, refetch };
}

interface CoursePageFormProps {
  course: AdminCourse;
  isLocked: boolean;
}

export function CoursePageForm({ course, isLocked }: CoursePageFormProps) {
  const messages = useMessages();
  const { apiErrors, editor, header, search, settings, teach } = messages;
  const categories = useCategoryChoice(course);
  const { mutate, error, isPending, isSuccess } = useUpdateCourseMutation(
    course.id
  );
  const submitOnce = useSubmitOnce(isPending);
  const [cover, setCover] = useState<ChosenPhoto | null>(null);

  const form = useForm<CoursePageFormValues>({
    resolver: zodResolver(createCoursePageSchema(messages)),
    values: {
      courseTitle: course.title,
      headline: course.headline ?? "",
      courseDescription: course.description ?? "",
      categoryId: String(course.categoryId),
      level: course.level || DEFAULT_COURSE_LEVEL,
      priceKind: course.free ? "free" : "paid",
      price: course.free ? "" : String(course.price),
    },
    resetOptions: KEEP_TYPED,
  });
  const { control, formState, handleSubmit, reset, setError } = form;
  const title = useWatch({ control, name: "courseTitle" });
  const isChanged = formState.isDirty || cover !== null;
  useUnsavedChanges(isChanged ? editor.parts.page : null);

  const onSubmit = (values: CoursePageFormValues) => {
    const free = values.priceKind === "free";
    submitOnce(() =>
      mutate(
        {
          changes: {
            title: values.courseTitle,
            headline: values.headline,
            description: values.courseDescription,
            categoryId: Number(values.categoryId),
            level: values.level,
            free,
            price: free ? 0 : Number(values.price),
          },
          coverFile: cover?.file,
        },
        {
          onSuccess: () => {
            reset(
              { ...values, price: free ? "" : values.price },
              REPLACE_TYPED
            );
            setCover(null);
          },
          onError: (reason) => {
            if (isTitleTaken(reason)) {
              setError(
                "courseTitle",
                { message: teach.titleTaken },
                { shouldFocus: true }
              );
            }
            // Without the new cover, the rest can still be saved.
            if (getApiErrorCode(reason) === API_ERROR_CODES.MEDIA_STORAGE_FULL) {
              setCover(null);
            }
          },
        }
      )
    );
  };

  const coverUrl = cover?.url ?? course.image;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-14 xl:grid-cols-[minmax(0,720px)_264px]">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <fieldset disabled={isLocked || isPending} className="min-w-0">
          <FieldGroup className="gap-5">
            <CoverPicker
              url={coverUrl}
              isChosen={cover !== null}
              onChoose={setCover}
            />
            <div className="space-y-1.5">
              <FormInput
                control={control}
                name="courseTitle"
                label={teach.title}
                maxLength={MAX_COURSE_TITLE_LENGTH}
              />
              <p className="text-right text-xs tabular-nums text-muted-foreground">
                {title.length}/{MAX_COURSE_TITLE_LENGTH}
              </p>
            </div>
            <FormInput
              control={control}
              name="headline"
              label={editor.headline}
              placeholder={editor.headlinePlaceholder}
              maxLength={MAX_LINE_LENGTH}
            />
            <FormTextarea
              control={control}
              name="courseDescription"
              label={editor.description}
              rows={8}
            />
            {categories.isLoadingError && (
              <LoadErrorAlert
                title={header.categoriesFailed}
                onRetry={categories.refetch}
              />
            )}
            <div className="grid items-start gap-5 min-[480px]:grid-cols-2 min-[480px]:gap-4">
              <FormSelect
                control={control}
                name="categoryId"
                label={teach.category}
                options={categories.options}
              />
              <FormSelect
                control={control}
                name="level"
                label={search.level}
                options={COURSE_LEVEL_VALUES.map((value) => ({
                  value,
                  label: messages.course.levels[value],
                }))}
              />
            </div>
            <FormProvider {...form}>
              <PriceFields />
            </FormProvider>
          </FieldGroup>
        </fieldset>
        <div className="mt-5">
          <SettingsFooter
            submitLabel={settings.saveChanges}
            isPending={isPending}
            isHidden={isLocked}
            error={
              error && !isTitleTaken(error)
                ? getApiErrorMessage(error, settings.saveFailed, apiErrors)
                : undefined
            }
            savedText={isSuccess && !isChanged ? settings.saved : undefined}
          />
        </div>
      </form>
      <CourseCardPreview
        control={control}
        coverUrl={coverUrl}
        instructor={course.createdBy}
      />
    </div>
  );
}
