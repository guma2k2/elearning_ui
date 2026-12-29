import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { FormInput } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import { FieldError, FieldGroup } from "@/components/ui/Field";
import { useSaveSectionMutation } from "@/features/teach/api/curriculumApi";
import { SECTION_FORM_ID } from "@/features/teach/openItem";
import {
  MAX_CONTENT_TITLE_LENGTH,
  createSectionSchema,
  type SectionFormValues,
} from "@/features/teach/schemas/curriculumSchemas";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useMessages } from "@/i18n/LanguageProvider";
import { getApiErrorMessage } from "@/types/api";
import type { Section } from "@/types/course";

interface SectionFormProps {
  courseId: number;
  /** Left out for a new section. */
  section?: Section;
  onClose: () => void;
}

export function SectionForm({ courseId, section, onClose }: SectionFormProps) {
  const messages = useMessages();
  const { apiErrors, common, editor, settings } = messages;
  const { mutate, error, isPending } = useSaveSectionMutation(courseId);
  const submitOnce = useSubmitOnce(isPending);
  const { control, formState, handleSubmit } = useForm<SectionFormValues>({
    resolver: zodResolver(createSectionSchema(messages)),
    defaultValues: {
      sectionTitle: section?.title ?? "",
      objective: section?.objective ?? "",
    },
  });
  useUnsavedChanges(
    formState.isDirty ? (section?.title ?? editor.newSection) : null,
    SECTION_FORM_ID
  );

  const onSubmit = ({ sectionTitle, objective }: SectionFormValues) =>
    submitOnce(() =>
      mutate(
        { id: section?.id, title: sectionTitle, objective },
        {
          onSuccess: () => {
            toast.success(settings.saved);
            onClose();
          },
        }
      )
    );

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4 bg-muted p-4 lg:pl-8"
    >
      <FieldGroup className="gap-4">
        <FormInput
          control={control}
          name="sectionTitle"
          label={editor.sectionTitle}
          maxLength={MAX_CONTENT_TITLE_LENGTH}
          autoFocus
        />
        <FormInput
          control={control}
          name="objective"
          label={editor.sectionGoal}
          maxLength={MAX_CONTENT_TITLE_LENGTH}
        />
      </FieldGroup>
      {error && (
        <FieldError>
          {getApiErrorMessage(error, common.saveFailed, apiErrors)}
        </FieldError>
      )}
      <div className="flex gap-2">
        <Button type="submit" size="sm">
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {editor.saveSection}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          {common.cancel}
        </Button>
      </div>
    </form>
  );
}
