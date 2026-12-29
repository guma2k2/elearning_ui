import { FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormInput, FormSelect } from "@/components/Form";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { SubmitButton } from "@/components/SubmitButton";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import { useCreateCourseMutation } from "@/features/teach/api/coursesApi";
import { toCategoryOptions } from "@/features/teach/categoryOptions";
import { PriceFields } from "@/features/teach/components/PriceFields";
import {
  MAX_COURSE_TITLE_LENGTH,
  createNewCourseSchema,
  type NewCourseFormValues,
} from "@/features/teach/schemas/teachSchemas";
import { useParentCategoriesQuery } from "@/hooks/useParentCategoriesQuery";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import { COURSE_LEVEL_VALUES, DEFAULT_COURSE_LEVEL } from "@/utils/constants";

interface NewCourseDialogProps {
  onClose: () => void;
  onCreated: () => void;
}

export function NewCourseDialog({ onClose, onCreated }: NewCourseDialogProps) {
  const messages = useMessages();
  const { apiErrors, common, course, header, search, teach } = messages;
  const categoriesQuery = useParentCategoriesQuery();
  const { mutate, error, isPending } = useCreateCourseMutation();
  const submitOnce = useSubmitOnce(isPending);

  const form = useForm<NewCourseFormValues>({
    resolver: zodResolver(createNewCourseSchema(messages)),
    defaultValues: {
      title: "",
      categoryId: "",
      level: DEFAULT_COURSE_LEVEL,
      priceKind: "paid",
      price: "",
    },
  });
  const { control, handleSubmit, setError } = form;
  const title = useWatch({ control, name: "title" });

  const isTitleTaken = (reason: unknown) =>
    getApiErrorCode(reason) === API_ERROR_CODES.COURSE_TITLE_DUPLICATED;

  const onSubmit = (values: NewCourseFormValues) => {
    const free = values.priceKind === "free";
    submitOnce(() =>
      mutate(
        {
          title: values.title,
          categoryId: Number(values.categoryId),
          level: values.level,
          free,
          price: free ? 0 : Number(values.price),
        },
        {
          onSuccess: onCreated,
          onError: (reason) => {
            if (isTitleTaken(reason)) {
              setError(
                "title",
                { message: teach.titleTaken },
                { shouldFocus: true }
              );
            }
          },
        }
      )
    );
  };

  // An error after closing would go unnoticed.
  const close = () => !isPending && onClose();

  return (
    <Dialog open onOpenChange={close}>
      <DialogHeader>
        <DialogTitle>{teach.newCourse}</DialogTitle>
        <DialogDescription>{teach.newCourseText}</DialogDescription>
      </DialogHeader>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 text-sm"
      >
        <FieldGroup className="gap-5">
          <div className="space-y-1.5">
            <FormInput
              control={control}
              name="title"
              label={teach.title}
              placeholder={teach.titlePlaceholder}
              maxLength={MAX_COURSE_TITLE_LENGTH}
            />
            <p className="text-right text-xs tabular-nums text-muted-foreground">
              {title.length}/{MAX_COURSE_TITLE_LENGTH}
            </p>
          </div>
          {categoriesQuery.isLoadingError && (
            <LoadErrorAlert
              title={header.categoriesFailed}
              onRetry={categoriesQuery.refetch}
            />
          )}
          <div className="grid items-start gap-5 min-[480px]:grid-cols-2 min-[480px]:gap-4">
            <FormSelect
              control={control}
              name="categoryId"
              label={teach.category}
              placeholder={teach.chooseCategory}
              options={toCategoryOptions(categoriesQuery.data ?? [])}
            />
            <FormSelect
              control={control}
              name="level"
              label={search.level}
              options={COURSE_LEVEL_VALUES.map((value) => ({
                value,
                label: course.levels[value],
              }))}
            />
          </div>
          <FormProvider {...form}>
            <PriceFields />
          </FormProvider>
        </FieldGroup>

        {error && !isTitleTaken(error) && (
          <Alert variant="destructive" title={teach.createFailed}>
            {getApiErrorMessage(error, teach.tryLater, apiErrors)}
          </Alert>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={close}
            disabled={isPending}
          >
            {common.cancel}
          </Button>
          <SubmitButton isPending={isPending}>
            {teach.createCourse}
          </SubmitButton>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
