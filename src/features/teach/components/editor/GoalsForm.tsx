import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SettingsFooter } from "@/components/settings/SettingsSection";
import { useUpdateCourseMutation } from "@/features/teach/api/editorApi";
import { LinesField } from "@/features/teach/components/editor/LinesField";
import { KEEP_TYPED, REPLACE_TYPED } from "@/features/teach/formReset";
import {
  goalsSchema,
  type GoalsFormValues,
} from "@/features/teach/schemas/teachSchemas";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { AdminCourse } from "@/types/course";

/** An empty list starts with one empty line to type in. */
function toLines(saved: string[] | null | undefined): string[] {
  return saved?.length ? saved : [""];
}

function toFormValues({
  objectives,
  requirements,
  targetAudiences,
}: Pick<
  AdminCourse,
  "objectives" | "requirements" | "targetAudiences"
>): GoalsFormValues {
  return {
    objectives: toLines(objectives),
    requirements: toLines(requirements),
    targetAudiences: toLines(targetAudiences),
  };
}

interface GoalsFormProps {
  course: AdminCourse;
  isLocked: boolean;
}

export function GoalsForm({ course, isLocked }: GoalsFormProps) {
  const { apiErrors, editor, settings } = useMessages();
  const { mutate, error, isPending, isSuccess } = useUpdateCourseMutation(
    course.id
  );
  const submitOnce = useSubmitOnce(isPending);
  const { control, formState, handleSubmit, reset } = useForm<GoalsFormValues>({
    resolver: zodResolver(goalsSchema),
    values: toFormValues(course),
    resetOptions: KEEP_TYPED,
  });
  useUnsavedChanges(formState.isDirty ? editor.parts.goals : null);

  const onSubmit = (changes: GoalsFormValues) =>
    submitOnce(() =>
      mutate(
        { changes },
        { onSuccess: () => reset(toFormValues(changes), REPLACE_TYPED) }
      )
    );

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="max-w-[720px]"
    >
      <fieldset
        disabled={isLocked || isPending}
        className="min-w-0 space-y-5 [&>*+*]:border-t [&>*+*]:pt-5"
      >
        <LinesField control={control} name="objectives" />
        <LinesField control={control} name="requirements" />
        <LinesField control={control} name="targetAudiences" />
      </fieldset>
      <div className="mt-5">
        <SettingsFooter
          submitLabel={settings.saveChanges}
          isPending={isPending}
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
  );
}
